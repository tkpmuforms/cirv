import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { make, model, year, bodyStyle, fuelType, transmission } = await req.json();

    // Construct a detailed prompt for the AI
    const prompt = `As a car valuation expert, analyze this car and assign credit value (between 50-200):
    Make: ${make}
    Model: ${model}
    Year: ${year}
    Body Style: ${bodyStyle || 'Not specified'}
    Fuel Type: ${fuelType || 'Not specified'}
    Transmission: ${transmission || 'Not specified'}

    Consider these factors:
    1. Luxury/Premium status (BMW, Mercedes, Tesla etc. get more credits)
    2. Age of the vehicle (newer cars get more credits)
    3. Uniqueness/Rarity
    4. Market desirability
    5. Environmental impact (EVs/Hybrids get bonus)
    
    Return only a number between 50 and 200 representing credits.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a car valuation expert. Respond only with a number between 50 and 200 representing credits based on the car's details."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    console.log('OpenAI Response:', data);

    // Extract the number from the response
    const creditsText = data.choices[0].message.content.trim();
    const credits = parseInt(creditsText.match(/\d+/)[0]);

    // Ensure the credits are within bounds
    const normalizedCredits = Math.max(50, Math.min(200, credits));

    return new Response(
      JSON.stringify({ credits: normalizedCredits }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});