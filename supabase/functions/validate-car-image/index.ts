import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { imageUrl } = await req.json()

    // Call OpenAI's API to analyze the image
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Is this image a photograph of a car or car interior? Please respond with only "true" if it shows either a car exterior or interior, or "false" if it does not appear to be car-related. The response should be exactly "true" or "false" with no other text.',
              },
              {
                type: 'image_url',
                image_url: imageUrl,
              },
            ],
          },
        ],
      }),
    })

    const data = await response.json()
    console.log('OpenAI response:', data) // Added logging for debugging
    const isValidCarImage = data.choices[0].message.content.trim().toLowerCase() === 'true'

    return new Response(
      JSON.stringify({ isValid: isValidCarImage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error validating image:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to validate image' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})