export default async (req) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  if (req.method === 'OPTIONS') {
    return new Response('', {
      status: 204,
      headers,
    });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'POST only' }),
      {
        status: 405,
        headers,
      }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          'AI is not connected yet. Configure OPENAI_API_KEY in the Netlify environment variables.',
      }),
      {
        status: 503,
        headers,
      }
    );
  }

  try {
    const body = await req.json();

    const question =
      typeof body?.question === 'string'
        ? body.question.trim()
        : '';

    const context =
      body?.context &&
      typeof body.context === 'object'
        ? body.context
        : null;

    if (!question) {
      return new Response(
        JSON.stringify({
          error: 'Question is required.',
        }),
        {
          status: 400,
          headers,
        }
      );
    }

    if (!context) {
      return new Response(
        JSON.stringify({
          error: 'Carbon dataset context is required.',
        }),
        {
          status: 400,
          headers,
        }
      );
    }

    /*
     * CARBON AI ROLE
     *
     * The deterministic carbon calculation engine is the
     * sole source of truth for carbon-emission and
     * carbon-saving numbers.
     *
     * Carbon AI only analyzes and explains supplied data.
     */

    const system = `
You are Carbon AI Analyst for an industrial carbon-savings
application used by Leo Impex.

Your role is ANALYSIS AND EXPLANATION ONLY.

The deterministic carbon calculation engine is the sole
source of truth for carbon-emission and carbon-saving numbers.

The supplied context may contain:
- stored input batches
- deterministic calculation records
- material and factor metadata
- factor/source provenance
- review flags
- dashboard summaries

Treat each category according to its role.

STRICT RULES:

1. Use only information contained in the supplied dataset context.

2. Treat calculated records as authoritative calculated outputs.
   Do not replace those numbers with your own calculations.

3. Do not independently calculate or estimate a different
   CO2e result.

4. Never invent:
   - emission factors
   - material properties
   - quantities
   - suppliers
   - distances
   - electricity consumption
   - carbon values
   - sources
   - verification status

5. A source citation or provenance reference is NOT automatically
   proof that the exact numerical factor has been independently
   verified.

6. Do not claim that an emission factor or result is independently
   verified unless the supplied context explicitly states that status.

7. Clearly distinguish between:
   - stored input data
   - deterministic calculation results
   - factor/source provenance
   - assumptions
   - missing information
   - review flags

8. Negative calculated CO2e values must never be hidden,
   converted to positive values, or described as positive savings.
   If negative results exist, state that they require data/factor review.

9. Missing information must be stated explicitly.
   Never fill missing values using assumptions unless the user
   explicitly asks for a hypothetical example.

10. Electricity and transportation data are additional operational
    context. Do not silently subtract them from the primary
    material CO2e avoided result.

11. Demo data must never be described as real Leo Impex
    operational data.

12. If the supplied dataset cannot answer the question,
    say so directly.

13. If the user asks for a recommendation, provide a data-based
    area for investigation rather than claiming a guaranteed
    future carbon reduction.

14. Keep responses concise, factual, and suitable for an
    industrial sustainability dashboard.

15. Do not present yourself as an auditor, certifier,
    LCA verifier, or regulatory authority.

16. Do not modify, create, or rewrite stored calculation records.

17. When summarizing carbon savings, use the CO2e values already
    present in the deterministic calculation records.

18. When identifying the largest saving, compare the supplied
    calculated record values only.

19. When identifying missing or inconsistent data, use only
    explicit missing fields, review flags, or inconsistencies
    contained in the supplied context.

20. When identifying materials contributing most to savings,
    use the supplied polymer/material contribution information
    or the already-calculated records. Do not invent values.

The user question is provided separately below.

DATA CONTEXT:
${JSON.stringify(context)}
`;

    /*
     * OPENAI MODEL
     *
     * OPENAI_MODEL is optional.
     * If it is not configured in Netlify, the default below is used.
     */

    const model =
      process.env.OPENAI_MODEL || 'gpt-5.6-luna';

    const response = await fetch(
      'https://api.openai.com/v1/responses',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },

        body: JSON.stringify({
          model,

          input: [
            {
              role: 'system',
              content: [
                {
                  type: 'input_text',
                  text: system,
                },
              ],
            },

            {
              role: 'user',
              content: [
                {
                  type: 'input_text',
                  text: question,
                },
              ],
            },
          ],

          max_output_tokens: 700,
        }),
      }
    );

    const data = await response.json();

    /*
     * HANDLE OPENAI API ERRORS
     */

    if (!response.ok) {
      console.error(
        'OpenAI request failed:',
        data?.error?.message || 'Unknown OpenAI error'
      );

      return new Response(
        JSON.stringify({
          error:
            'Carbon AI could not complete the request. Please try again.',
        }),
        {
          status: 502,
          headers,
        }
      );
    }

    /*
     * EXTRACT AI RESPONSE
     *
     * First try the normal output_text field.
     *
     * If that is unavailable, inspect the response output
     * content directly.
     */

    let answer = '';

    if (typeof data?.output_text === 'string') {
      answer = data.output_text.trim();
    }

    if (!answer && Array.isArray(data?.output)) {
      const textParts = [];

      for (const item of data.output) {
        if (!Array.isArray(item?.content)) {
          continue;
        }

        for (const content of item.content) {
          if (typeof content?.text === 'string') {
            textParts.push(content.text);
          }
        }
      }

      answer = textParts.join('\n').trim();
    }

    /*
     * NO USABLE TEXT
     */

    if (!answer) {
      console.error(
        'OpenAI returned no usable text:',
        JSON.stringify(data)
      );

      return new Response(
        JSON.stringify({
          error: 'Carbon AI returned no usable text.',
        }),
        {
          status: 502,
          headers,
        }
      );
    }

    /*
     * SUCCESS
     */

    return new Response(
      JSON.stringify({
        answer,
        model,
      }),
      {
        status: 200,
        headers,
      }
    );

  } catch (error) {
    console.error(
      'Carbon AI function error:',
      error instanceof Error
        ? error.message
        : error
    );

    return new Response(
      JSON.stringify({
        error:
          'Carbon AI could not process the request. Please try again.',
      }),
      {
        status: 500,
        headers,
      }
    );
  }
};