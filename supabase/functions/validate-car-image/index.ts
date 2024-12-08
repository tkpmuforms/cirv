import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { imageUrl } = await req.json()
    
    if (!imageUrl) {
      console.error('No image URL provided')
      return new Response(
        JSON.stringify({ error: 'No image URL provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Full received imageUrl:', imageUrl)
    console.log('ImageUrl type:', typeof imageUrl)

    // For OpenAI API, we need to convert the image to a data URL format
    // The image should be in format: data:image/jpeg;base64,/9j/4AAQSkZJRg...
    let processedImageUrl = imageUrl
    if (imageUrl.startsWith('blob:')) {
      // If it's a blob URL, we need the actual image data
      console.error('Blob URLs are not supported directly. Please send the image as a base64 data URL')
      return new Response(
        JSON.stringify({ error: 'Please send the image as a base64 data URL' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    } else if (!imageUrl.startsWith('data:image/')) {
      console.error('Invalid image format. URL must start with data:image/')
      return new Response(
        JSON.stringify({ error: 'Invalid image format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Extract and validate base64 data
    const base64Data = imageUrl.split(',')[1]
    if (!base64Data) {
      console.error('No base64 data found in the image URL')
      return new Response(
        JSON.stringify({ error: 'Invalid image data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Base64 validation - First 100 chars:', base64Data.substring(0, 100))
    console.log('Base64 data length:', base64Data.length)

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Is this image related to a car? It can be an exterior view, interior view, or a clear photo of car parts. Please respond with just 'true' if it shows any valid car-related content, or 'false' if it's not related to cars or is unclear."
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 10
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenAI API error:', errorText)
      throw new Error('Failed to validate image with OpenAI')
    }

    const data = await response.json()
    console.log('OpenAI API response:', data)

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('Invalid response structure from OpenAI:', data)
      throw new Error('Invalid response from OpenAI')
    }

    const result = data.choices[0].message.content.toLowerCase().includes('true')
    
    return new Response(
      JSON.stringify({ isValid: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})