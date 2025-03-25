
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
    const { imageUrl, type } = await req.json()
    
    if (!imageUrl) {
      console.error('No image URL provided')
      return new Response(
        JSON.stringify({ error: 'No image URL provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // For OpenAI API, we need to validate the image format
    if (!imageUrl.startsWith('data:image/')) {
      console.error('Invalid image format. URL must start with data:image/')
      return new Response(
        JSON.stringify({ error: 'Invalid image format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Define the validation prompt based on image type
    let validationPrompt = ""
    if (type === 'license_front') {
      validationPrompt = "Is this image clearly showing the front of a driver's license or ID card? You can see personal information, photo, and license details. Respond with just 'true' if it's valid, or 'false' if it's not clearly a driver's license front."
    } else if (type === 'license_back') {
      validationPrompt = "Is this image clearly showing the back of a driver's license or ID card? You can see barcode, additional information, or other verification marks. Respond with just 'true' if it's valid, or 'false' if it's not clearly a driver's license back."
    } else if (type === 'car_exterior') {
      validationPrompt = "Is this image clearly showing the exterior of a car? Respond with just 'true' if it shows a car exterior view, or 'false' if not."
    } else if (type === 'car_interior') {
      validationPrompt = "Is this image clearly showing the interior of a car? Respond with just 'true' if it shows a car interior, or 'false' if not."
    } else if (type === 'car_odometer') {
      validationPrompt = "Is this image clearly showing a car's odometer/mileage display? Respond with just 'true' if you can see the odometer reading, or 'false' if not."
    } else if (type === 'registration_document') {
      validationPrompt = "Is this image clearly showing a vehicle registration document or registration card? You should be able to see information like license plate, owner name, expiration date, etc. Respond with just 'true' if it's a valid registration document, or 'false' if not."
    } else {
      return new Response(
        JSON.stringify({ error: 'Invalid image type' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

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
                text: validationPrompt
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
