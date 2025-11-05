<?php
/**
 * Gemini API Handler
 * Handles all Gemini API interactions server-side
 */

if (!defined('ABSPATH')) {
    exit;
}

class CFAI_Gemini_Handler {
    
    private $api_key;
    private $base_url = 'https://generativelanguage.googleapis.com/v1beta';
    
    /**
     * Constructor
     */
    public function __construct() {
        $this->api_key = get_option('cfai_gemini_api_key', '');
        
        if (empty($this->api_key)) {
            throw new Exception('Gemini API key is not configured. Please set it in the plugin settings.');
        }
    }
    
    /**
     * Make API request to Gemini
     */
    private function make_request($endpoint, $data) {
        $url = $this->base_url . '/' . $endpoint . '?key=' . $this->api_key;
        
        $response = wp_remote_post($url, array(
            'headers' => array(
                'Content-Type' => 'application/json',
            ),
            'body' => json_encode($data),
            'timeout' => 120,
        ));
        
        if (is_wp_error($response)) {
            throw new Exception('API request failed: ' . $response->get_error_message());
        }
        
        $body = wp_remote_retrieve_body($response);
        $status_code = wp_remote_retrieve_response_code($response);
        
        if ($status_code !== 200) {
            $error_data = json_decode($body, true);
            $error_message = isset($error_data['error']['message']) 
                ? $error_data['error']['message'] 
                : 'API request failed with status ' . $status_code;
            throw new Exception($error_message);
        }
        
        return json_decode($body, true);
    }
    
    /**
     * Generate content ideas
     */
    public function generate_content_ideas($model, $pillars, $audience, $count, $context) {
        $prompt = "You are an expert content strategist. Your task is to generate {$count} viral content ideas for social media.

**Content Strategy Details:**
- **Content Pillars:** {$pillars}
- **Target Audience:** {$audience}
" . ($context ? "- **Additional Context:** {$context}\n" : "") . "
**Instructions:**
1. Brainstorm {$count} unique and engaging content ideas that align with the provided strategy.
2. For each idea, provide a catchy 'title' and a brief 'description' explaining the concept.
3. Assign each idea to one of the specified content pillars.
4. Ensure the output is a valid JSON object containing a single key \"ideas\", which is an array of idea objects. Each object must have \"title\", \"description\", and \"pillar\" keys.
5. The ideas should be creative, relevant to the audience, and have a high potential for engagement.
6. Do not include any text or markdown formatting outside of the main JSON object.
7. IMPORTANT: All output content (title, description, pillar) MUST be in Bahasa Indonesia.";

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
            'generationConfig' => array(
                'responseMimeType' => 'application/json',
                'responseSchema' => array(
                    'type' => 'object',
                    'properties' => array(
                        'ideas' => array(
                            'type' => 'array',
                            'items' => array(
                                'type' => 'object',
                                'properties' => array(
                                    'title' => array('type' => 'string'),
                                    'description' => array('type' => 'string'),
                                    'pillar' => array('type' => 'string'),
                                ),
                                'required' => array('title', 'description', 'pillar'),
                            ),
                        ),
                    ),
                    'required' => array('ideas'),
                ),
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        $text = $response['candidates'][0]['content']['parts'][0]['text'];
        $clean_json = preg_replace('/^```json|```$/', '', trim($text));
        $json_data = json_decode($clean_json, true);
        
        return $json_data['ideas'] ?? array();
    }
    
    /**
     * Expand content
     */
    public function expand_content($model, $idea) {
        $idea_title = isset($idea['title']) ? $idea['title'] : '';
        $idea_description = isset($idea['description']) ? $idea['description'] : '';
        $idea_pillar = isset($idea['pillar']) ? $idea['pillar'] : '';
        
        $prompt = "You are a professional content creator. Your task is to expand the following content idea into a short, engaging article or script (around 150-200 words).

**Content Idea:**
- **Title:** {$idea_title}
- **Description:** {$idea_description}
- **Pillar:** {$idea_pillar}

**Instructions:**
1. Write a compelling piece of content based on the idea.
2. The tone should be engaging and informative.
3. Structure the content with a clear beginning, middle, and end.
4. Do not include a title or headings in your response. Just provide the body of the content.
5. Focus on providing value to the reader.
6. IMPORTANT: The entire output article/script MUST be written in Bahasa Indonesia.";

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        return $response['candidates'][0]['content']['parts'][0]['text'];
    }
    
    /**
     * Rewrite with persona
     */
    public function rewrite_with_persona($model, $content, $persona) {
        $persona_name = isset($persona['name']) ? $persona['name'] : '';
        $persona_description = isset($persona['description']) ? $persona['description'] : '';
        
        $prompt = "You are a master of voice and tone. Your task is to rewrite the following text to embody the specified persona.

**Persona:**
- **Name:** {$persona_name}
- **Description:** {$persona_description}

**Original Content:**
---
{$content}
---

**Instructions:**
1. Thoroughly understand the persona's characteristics.
2. Rewrite the original content to perfectly match the persona's voice, tone, and style.
3. Maintain the core message and information of the original content.
4. Provide only the rewritten text in your response.
5. IMPORTANT: The rewritten text MUST be in Bahasa Indonesia.";

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        return $response['candidates'][0]['content']['parts'][0]['text'];
    }
    
    /**
     * Format as Twitter thread
     */
    public function format_as_twitter_thread($model, $content, $options) {
        $post_count = isset($options['postCount']) ? intval($options['postCount']) : 10;
        $hashtags = isset($options['hashtags']) ? $options['hashtags'] : '';
        $custom_cta = isset($options['customCTA']) ? $options['customCTA'] : '';
        
        $instructions = array(
            "Analyze the content and structure it into a logical {$post_count}-post thread.",
            "Each post must be under 280 characters.",
            "Follow a general narrative arc:
        - Start with a strong 'Hook' to capture attention.
        - Introduce the 'Problem' and 'Agitate' the reader's pain points.
        - Present the 'Solution' or main value proposition.
        - Conclude with a 'Summary' of key takeaways.
        - The final post must be the 'CTA' (Call to Action).",
            "Assign a relevant 'section' name to each post (e.g., 'Hook', 'Problem', 'Solution Step 1', 'Summary', 'CTA').",
            "Use emojis, line breaks, and strong language to make the thread highly engaging.",
            "IMPORTANT: The content of each tweet in the thread MUST be in Bahasa Indonesia.",
        );
        
        if ($hashtags) {
            $instructions[] = "Incorporate the following hashtags naturally where relevant: {$hashtags}";
        }
        
        if ($custom_cta) {
            $instructions[] = "The final 'CTA' post must contain the following text: \"{$custom_cta}\"";
        } else {
            $instructions[] = "The final 'CTA' post should encourage engagement (e.g., ask a question, ask for follows/likes).";
        }
        
        $instructions[] = "The final output MUST be a valid JSON object with a single key \"thread\". This key should contain an array of {$post_count} post objects. Each object must have an 'id' (1-{$post_count}), a 'section', and 'content'. Do not include markdown formatting.";
        
        $prompt = "You are a Twitter/X growth expert specializing in viral content frameworks. Your task is to convert the following content into a viral {$post_count}-post Twitter thread.

**Original Content:**
---
{$content}
---

**Instructions:**
" . implode("\n", array_map(function($inst, $i) { return ($i + 1) . ". {$inst}"; }, $instructions, array_keys($instructions)));

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
            'generationConfig' => array(
                'responseMimeType' => 'application/json',
                'responseSchema' => array(
                    'type' => 'object',
                    'properties' => array(
                        'thread' => array(
                            'type' => 'array',
                            'items' => array(
                                'type' => 'object',
                                'properties' => array(
                                    'id' => array('type' => 'number'),
                                    'section' => array('type' => 'string'),
                                    'content' => array('type' => 'string'),
                                ),
                                'required' => array('id', 'section', 'content'),
                            ),
                        ),
                    ),
                    'required' => array('thread'),
                ),
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        $text = $response['candidates'][0]['content']['parts'][0]['text'];
        $clean_json = preg_replace('/^```json|```$/', '', trim($text));
        $json_data = json_decode($clean_json, true);
        
        $thread = $json_data['thread'] ?? array();
        
        // Format response to match expected structure
        return array_map(function($post) {
            return array(
                'id' => isset($post['id']) ? intval($post['id']) : 0,
                'section' => isset($post['section']) ? $post['section'] : '',
                'content' => isset($post['content']) ? $post['content'] : '',
            );
        }, $thread);
    }
    
    /**
     * Format as single tweet
     */
    public function format_as_single_tweet($model, $content) {
        $prompt = "You are a Twitter/X copywriter. Your task is to condense the following content into a single, impactful tweet under 280 characters.

**Original Content:**
---
{$content}
---

**Instructions:**
1. Distill the core message of the content.
2. Write a concise and compelling tweet.
3. Incorporate relevant hashtags and emojis.
4. Ensure the tweet is under 280 characters.
5. The final output MUST be a valid JSON object with a single key \"tweet\" containing the tweet text. Do not include markdown formatting.
6. IMPORTANT: The tweet text MUST be in Bahasa Indonesia.";

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
            'generationConfig' => array(
                'responseMimeType' => 'application/json',
                'responseSchema' => array(
                    'type' => 'object',
                    'properties' => array(
                        'tweet' => array('type' => 'string'),
                    ),
                    'required' => array('tweet'),
                ),
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        $text = $response['candidates'][0]['content']['parts'][0]['text'];
        $clean_json = preg_replace('/^```json|```$/', '', trim($text));
        $json_data = json_decode($clean_json, true);
        
        return $json_data['tweet'] ?? '';
    }
    
    /**
     * Generate image
     */
    public function generate_image($prompt, $aspect_ratio) {
        // Note: Imagen API structure may differ - adjust based on actual API response
        $data = array(
            'prompt' => $prompt,
            'numberOfImages' => 1,
            'aspectRatio' => $aspect_ratio,
            'outputMimeType' => 'image/jpeg',
        );
        
        // Try Imagen endpoint
        try {
            $response = $this->make_request("models/imagen-4.0-generate-001:generateImages", $data);
        } catch (Exception $e) {
            // If endpoint doesn't work, try alternative structure
            // This might need adjustment based on actual Gemini Imagen API
            throw new Exception('Image generation not available: ' . $e->getMessage());
        }
        
        // Handle different possible response structures
        if (isset($response['generatedImages'][0]['image']['imageBytes'])) {
            return $response['generatedImages'][0]['image']['imageBytes'];
        } elseif (isset($response['images'][0]['imageBytes'])) {
            return $response['images'][0]['imageBytes'];
        } elseif (isset($response['generatedImages'][0]['imageBytes'])) {
            return $response['generatedImages'][0]['imageBytes'];
        } else {
            throw new Exception('Invalid response format from image API. Response: ' . json_encode($response));
        }
    }
    
    /**
     * Rephrase content
     */
    public function rephrase_content($model, $content) {
        $prompt = "You are an expert copy editor. Your task is to rephrase the following text to be more engaging, clear, and impactful for a social media audience.

**Original Content:**
---
{$content}
---

**Instructions:**
1. Improve the clarity, flow, and readability of the text.
2. Strengthen the language to make it more compelling.
3. Maintain the original core message and intent.
4. Provide only the rephrased text as your response.
5. IMPORTANT: The rephrased text MUST be in Bahasa Indonesia.";

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        return $response['candidates'][0]['content']['parts'][0]['text'];
    }
    
    /**
     * Shorten content
     */
    public function shorten_content($model, $content) {
        $prompt = "You are an expert copy editor. Your task is to shorten the following text, making it more concise and to the point without losing its core meaning.

**Original Content:**
---
{$content}
---

**Instructions:**
1. Reduce the word count significantly.
2. Remove filler words and redundant phrases.
3. Maintain the original core message and intent.
4. Provide only the shortened text as your response.
5. IMPORTANT: The shortened text MUST be in Bahasa Indonesia.";

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        return $response['candidates'][0]['content']['parts'][0]['text'];
    }
    
    /**
     * Expand edited content
     */
    public function expand_edited_content($model, $content) {
        $prompt = "You are an expert content writer. Your task is to expand upon the following text, adding more detail, examples, or explanations to make it more comprehensive.

**Original Content:**
---
{$content}
---

**Instructions:**
1. Elaborate on the existing points.
2. Add relevant details, examples, or context.
3. Maintain the original core message and intent, but with more depth.
4. Provide only the expanded text as your response.
5. IMPORTANT: The expanded text MUST be in Bahasa Indonesia.";

        $data = array(
            'contents' => array(
                array(
                    'parts' => array(
                        array('text' => $prompt)
                    )
                )
            ),
        );
        
        $response = $this->make_request("models/{$model}:generateContent", $data);
        
        if (!isset($response['candidates'][0]['content']['parts'][0]['text'])) {
            throw new Exception('Invalid response format from API');
        }
        
        return $response['candidates'][0]['content']['parts'][0]['text'];
    }
}

