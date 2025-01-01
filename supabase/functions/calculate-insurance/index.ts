import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!openAIApiKey) {
      console.error('OpenAI API key is not configured');
      throw new Error('OpenAI API key is not configured');
    }

    const { carDetails, days } = await req.json();
    
    console.log('Calculating insurance for:', { 
      car: `${carDetails.year} ${carDetails.make} ${carDetails.model}`, 
      days 
    });

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',  // Changed from 'gpt-4o-mini' to the correct model name
        messages: [
          { 
            role: 'system', 
            content: 'You are an insurance cost calculator. Return only a number representing the daily insurance cost in USD.' 
          },
          { 
            role: 'user', 
            content: `Calculate a daily insurance cost for a ${carDetails.year} ${carDetails.make} ${carDetails.model}, body style: ${carDetails.bodyStyle}. The rental duration is ${days} days. Return only a number representing the daily insurance cost in USD.`
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      throw new Error(errorData.error?.message || 'Failed to calculate insurance cost');
    }

    const data = await response.json();
    console.log('OpenAI response:', data);

    if (!data.choices?.[0]?.message?.content) {
      throw new Error('Invalid response format from OpenAI');
    }

    const dailyCost = parseFloat(data.choices[0].message.content);
    if (isNaN(dailyCost)) {
      throw new Error('Invalid cost calculation from OpenAI');
    }

    const totalCost = dailyCost * days;
    console.log('Calculated insurance cost:', { dailyCost, totalCost });

    return new Response(
      JSON.stringify({ dailyCost, totalCost }), 
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error calculating insurance:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to calculate insurance cost',
        details: error.toString()
      }), 
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});