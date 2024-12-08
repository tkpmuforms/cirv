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

    console.log('Received imageUrl:', imageUrl)
    console.log('ImageUrl type:', typeof imageUrl)
    console.log('ImageUrl length:', imageUrl.length)
    console.log('ImageUrl starts with:', imageUrl.substring(0, 50) + '...')

    // Extract base64 data from the data URL
    const base64Data = imageUrl.split(',')[1]
    console.log('Base64 data length:', base64Data ? base64Data.length : 'No base64 data found')
    console.log('Base64 data starts with:', base64Data ? base64Data.substring(0, 50) + '...' : 'No base64 data')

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
                text: "Is this image a photo of a car, car interior, or car parts? Please respond with just 'true' if it shows any of these, or 'false' if it doesn't."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Data}`,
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