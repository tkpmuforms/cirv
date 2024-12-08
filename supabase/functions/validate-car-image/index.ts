import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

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
                text: 'Is this image a photograph of a car? Please respond with only "true" if it is a clear photo of a car, or "false" if it is not or if you are unsure. The response should be exactly "true" or "false" with no other text.',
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