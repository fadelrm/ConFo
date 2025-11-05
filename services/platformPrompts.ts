// Platform-Specific Prompts for Content Expansion
// Based on 10+ years of social media expertise

import { Platform } from '../types';

export interface PlatformCharacteristics {
  name: string;
  description: string;
  format: string;
  length: string;
  hook: string;
  structure: string[];
  tone: string;
  viralElements: string[];
  cta: string;
  examples: string;
}

// Platform mapping for simplified UI options
const PLATFORM_MAPPING: Record<Platform, { basePlatform: string; format: string }> = {
  'YouTube': { basePlatform: 'YouTube', format: 'long_form_video' },
  'Email': { basePlatform: 'Email', format: 'email' },
  'X_Threads_Short': { basePlatform: 'Twitter_Single', format: 'micro_text' },
  'X_Threads_Thread': { basePlatform: 'Twitter_Threads', format: 'long_text' },
  'Short_Video': { basePlatform: 'TikTok', format: 'short_video' },
  'Community': { basePlatform: 'Community', format: 'community' },
  'LinkedIn': { basePlatform: 'LinkedIn', format: 'long_text' },
  'TTS_Script': { basePlatform: 'TTS_Script', format: 'tts_script' },
  'Generic': { basePlatform: 'Generic', format: 'generic' }
};

export const PLATFORM_CHARACTERISTICS: Record<Platform, PlatformCharacteristics> = {
  YouTube: {
    name: 'YouTube',
    description: 'Long-form educational and entertainment content',
    format: '8-15 minute videos (Shorts: 15-60 seconds)',
    length: '8-15 min videos, Shorts: 15-60 sec',
    hook: 'First 3 seconds: Immediate hook (question, surprising visual, pattern interrupt)',
    structure: [
      'First 3 seconds: Immediate hook',
      'Retention: Switch scenes/topics every 20-30 seconds',
      'Educational/Tutorial: Problem-solving, step-by-step, surprising results',
      'Story-Based: Personal experience, emotional arc, unique perspective',
      'Entertainment: Relatable humor, quick punchlines, meme-worthy',
      'End screen: Clear call-to-action (subscribe, like, playlist)'
    ],
    tone: 'Educational, entertaining, authentic, engaging',
    viralElements: [
      'High retention rate (60%+)',
      'Replays',
      'High watch time',
      'Shares',
      'Community posts',
      'Clip potential for Shorts'
    ],
    cta: 'Subscribe, like, add to playlist, comment',
    examples: 'Tutorials, story-based commentary, entertainment skits, unboxing/reviews, listicles, behind-the-scenes'
  },
  
  Email: {
    name: 'Email Marketing',
    description: 'Permission-based, personal communication',
    format: '50-150 words max (mobile-first), single CTA',
    length: '30 sec subject line, 2-3 min read',
    hook: 'Subject line: 6-8 words, personalization, curiosity gap (no clickbait). First line: Complete the curiosity loop immediately',
    structure: [
      'Subject line: 6-8 words, personal, curiosity gap',
      'Preview text: Extended subject, complementary info',
      'First line: Complete curiosity loop immediately',
      'Body: 50-150 words max (mobile-first)',
      'Single clear CTA'
    ],
    tone: 'Personal, conversational, valuable, authentic',
    viralElements: [
      '30-45% open rate (top 1%)',
      '5-10% click-through rate',
      '15%+ forwards',
      'Urgency-based',
      'Exclusive data/insights'
    ],
    cta: 'Click link, reply, forward, subscribe',
    examples: 'Personal stories, exclusive data, mini-courses, founder letters, controversy/questions'
  },
  
  'X_Threads_Short': {
    name: 'X & Threads (Short/quote Post)',
    description: 'Single post format for X/Twitter and Threads - optimized for maximum shareability',
    format: '280 characters per tweet/post',
    length: '100-200 characters (under limit but meaty)',
    hook: 'First line is EVERYTHING. Must be question, contrarian, data point, or emotional hook. 280 characters total to deliver hook + proof + CTA.',
    structure: [
      'First 20-40 characters: Hook (question, contrarian, data)',
      'Next 100-150 characters: Proof, detail, insight',
      'Final 50-80 characters: Actionable or CTA (implicit or explicit)',
      'Include image/GIF if possible (increases engagement 50%+)',
      'Mix of Authority (30%), Personality (40%), Shareability (30%)'
    ],
    tone: 'Authoritative, witty, shareable, personality-driven',
    viralElements: [
      '50K-200K impressions (low viral)',
      '200K-500K impressions (medium viral)',
      '500K-1.5M impressions (high viral)',
      'High retweet:like ratio',
      'Shareability (bookmark for later)',
      'Data/stats that prove points',
      'Quotable and memorable'
    ],
    cta: 'Retweet, like, comment, follow, bookmark',
    examples: 'Hot takes, questions, data/stats, humor/memes, contrarian views, quotable insights'
  },
  
  'X_Threads_Thread': {
    name: 'X & Threads (Thread Post)',
    description: 'Deep-dive thread format for X/Twitter and Threads - optimized for engagement and shares',
    format: '5-10 tweets/posts building narrative',
    length: '5-10 tweets (7 is sweet spot)',
    hook: 'First tweet/post is hook (question, data, contrarian). Next 4-6 posts prove/explain. Last 1-2 posts deliver insight + CTA. Each post should be standalone worthy.',
    structure: [
      'Tweet/Post 1: Hook (question, data, contrarian, or story setup)',
      'Posts 2-5: Proof/Explanation (each post standalone valuable)',
      'Posts 6-7: Deepest insight (often most-quoted)',
      'Posts 8-9: Actionable insight (what to DO)',
      'Post 10: CTA + Engagement (organic question)',
      'Include images every 2-3 posts (highly recommended)'
    ],
    tone: 'Expert, authoritative, shareable, thoughtful',
    viralElements: [
      '100K-300K impressions (low viral)',
      '300K-800K impressions (medium viral)',
      '800K-2M impressions (high viral)',
      'First tweet engagement determines distribution',
      'Thread completion (70%+ read through)',
      'Quote tweets/posts (2-5% of reach)'
    ],
    cta: 'Like, retweet/repost, comment, follow, bookmark',
    examples: 'Breakdowns, data analysis, frameworks, personal stories, controversial opinions, step-by-step guides'
  },
  
  'Short_Video': {
    name: 'Short Video (TikTok, IG)',
    description: 'Short-form viral video content for TikTok and Instagram Reels',
    format: '15-60 seconds, vertical video, trending audio',
    length: '21-34 seconds (high engagement sweet spot)',
    hook: 'First 0.3 seconds: MUST stop scroll with visual shock, text pop, or audio surprise. First 1 second: establish context. First 3 seconds: hook must be delivered.',
    structure: [
      '0-0.3 seconds: Pattern interrupt (visual shock, text pop, audio surprise)',
      '0.3-1 second: Establish context (who/what/where)',
      '1-3 seconds: Hook delivered (why you should care)',
      '3-50 seconds: Engagement loops (change every 3-5 seconds)',
      '45-58 seconds: Payoff/Transformation (deliver on hook promise)',
      '55-60 seconds: Call-to-action (platform-native engagement)'
    ],
    tone: 'High energy, authentic, trendy, entertaining, relatable',
    viralElements: [
      '1-5M impressions (trending)',
      '2-10M impressions (educational)',
      '5-50M impressions (entertainment)',
      '70%+ retention rate required for algorithmic boost',
      'Trending audio + unique angle (40% of success)',
      'Quick visual transitions every 3-5 seconds',
      'Relatable scenarios'
    ],
    cta: 'Duet, stitch, comment, follow, like, share',
    examples: 'Trend participation, educational, dance, comedy, storytelling transitions, challenges, lip-sync, POV, transformations, before/after'
  },
  
  Community: {
    name: 'Community',
    description: 'Exclusive community platforms (Circle, Patreon, Discord)',
    format: 'Exclusive lessons, discussions, polls, channels, threads',
    length: '10-20 min engaged reading, real-time conversations',
    hook: 'Exclusivity: "First-to-know content". Live AMA: Direct access to founder/expert. Real-time: Live conversations',
    structure: [
      'Exclusive Announcements: First-to-know, insider info',
      'Live AMA: Real-time Q&A with founder/expert',
      'Monthly Challenges: Gamified contests',
      'Member Spotlight: Feature member wins/journey',
      'Collaborative Projects: Members co-create',
      'Resource Vault: Curated templates, frameworks',
      'Channels/Threads: Organized discussions',
      'Voice Conversations: Real-time audio interactions'
    ],
    tone: 'Exclusive, connected, valuable, community-focused, authentic',
    viralElements: [
      '50%+ participation',
      '100+ comments per post',
      'Member engagement = growth',
      'FOMO drives external sharing',
      '80%+ retention rate',
      'Community strengthens',
      'Real-time engagement',
      'Strong community bonds'
    ],
    cta: 'Join community, participate in challenge, share externally, join server',
    examples: 'Exclusive content (Circle), patron-exclusive posts (Patreon), channel discussions (Discord), AMAs, challenges, member spotlights, collaborative projects'
  },
  
  LinkedIn: {
    name: 'LinkedIn',
    description: 'Professional networking and thought leadership',
    format: 'Long-form posts, articles, short posts',
    length: '300-1,300 words for posts, longer for articles',
    hook: 'Professional insight: "10 years in [industry] taught me...". Data-driven: "After analyzing 1M profiles..."',
    structure: [
      'Professional Story: Career journey, lessons learned',
      'Industry Insights: Trends, predictions, analysis',
      'Data-Driven: Statistics, research, case studies',
      'Thought Leadership: Unique perspectives on industry',
      'Personal Brand: Expertise demonstration',
      'Networking: Building professional relationships'
    ],
    tone: 'Professional, authoritative, insightful, authentic',
    viralElements: [
      'High engagement from industry peers',
      'Comments from industry leaders',
      'Shares within professional network',
      'LinkedIn algorithm boost',
      'Thought leadership positioning',
      'Professional credibility'
    ],
    cta: 'Connect, comment, share, follow, message',
    examples: 'Career stories, industry insights, data analysis, thought leadership, personal brand building'
  },
  
  'TTS_Script': {
    name: 'TTS Script',
    description: 'Text-to-Speech optimized script for all TTS platforms (ElevenLabs, Google, Azure, etc.)',
    format: 'TTS-optimized script with natural pauses, emphasis, and pronunciation guides',
    length: 'Variable (typically 30 seconds to 5 minutes when spoken)',
    hook: 'Engaging hook in first 3 seconds (conversational, attention-grabbing)',
    structure: [
      'Engaging hook (first 3 seconds)',
      'Clear narrative flow with natural pauses',
      'Strategic emphasis placement for key points',
      'Natural pause points (periods, commas, dashes, ellipsis)',
      'Strong closing (last 5 seconds)',
      'Pronunciation guides for difficult words',
      'Optimized for TTS platform (SSML/Audio Tags if applicable)'
    ],
    tone: 'Conversational, natural, engaging, optimized for spoken word',
    viralElements: [
      'Natural-sounding when read aloud',
      'Proper pacing and pauses for comprehension',
      'Strategic emphasis on key points',
      'Platform-optimized (ElevenLabs, Google, Azure compatible)',
      'Ready to copy-paste directly',
      'Includes pronunciation guides',
      'Optimized punctuation for natural speech'
    ],
    cta: 'Listen, engage, share audio content',
    examples: 'Podcast scripts, voiceover content, audio ads, educational audio, voice notes, TTS narration'
  },
  
  Generic: {
    name: 'Generic',
    description: 'Universal content format',
    format: '150-200 words',
    length: '150-200 words',
    hook: 'Clear value proposition in first sentence',
    structure: [
      'Clear beginning, middle, and end',
      'Engaging and informative',
      'Focus on providing value'
    ],
    tone: 'Engaging, informative, valuable',
    viralElements: [
      'Clear value proposition',
      'Engaging content',
      'Informative and useful'
    ],
    cta: 'Engage, share, follow',
    examples: 'General content, adaptable to any platform'
  }
};

/**
 * Get TTS Conversion Master Prompt
 */
const getTTSConversionPrompt = (
  originalScript: string,
  config: {
    platform?: 'elevenlabs' | 'google' | 'azure' | 'generic';
    voiceStyle?: 'professional' | 'casual' | 'energetic' | 'neutral';
    targetAudience?: string;
    audioLength?: '30s' | '1m' | '2m' | '5m' | '10m+';
    includeSSML?: boolean;
    includeAudioTags?: boolean;
    emphasizeKeypoints?: boolean;
    addPauseGuides?: boolean;
  } = {}
): string => {
  const {
    platform = 'generic',
    voiceStyle = 'casual',
    targetAudience = 'General audience',
    audioLength = '2m',
    includeSSML = false,
    includeAudioTags = false,
    emphasizeKeypoints = true,
    addPauseGuides = true
  } = config;

  const platformGuides = {
    elevenlabs: `
ELEVENLABS OPTIMIZATION:
- Supports SSML tags: <emphasis>, <break>, <prosody>, <phoneme>
- Supports Audio Tags (v3): [emotions], [style], [pace] in brackets
- Best for: Expressive, natural-sounding voice
- Capitalize important words for subtle emphasis: "This is CRUCIAL"
- Use ellipsis (...) for dramatic pauses
- Use dashes — for thoughtful pauses
    `,
    google: `
GOOGLE TEXT-TO-SPEECH OPTIMIZATION:
- Supports SSML: <emphasis>, <break>, <prosody>, <phoneme>
- No audio tags support
- Best for: Clear, professional speech
- Use proper punctuation (periods, commas, question marks)
- Numbers should be written out (e.g., "one million" not "1M")
- Abbreviations should be spelled out unless commonly spoken
    `,
    azure: `
AZURE TEXT-TO-SPEECH OPTIMIZATION:
- Supports SSML: <emphasis>, <break>, <voice>, <prosody>
- Extensive prosody control (pitch, rate, volume)
- Best for: High-control applications
- Use SSML for precise pause timing
- Supports multiple voices within one script
- Numbers can be digits or written out (auto-detects)
    `,
    generic: `
GENERIC TTS OPTIMIZATION:
- Works with all platforms
- Focus on punctuation for pauses
- No special markup (maximum compatibility)
- Use periods (.), commas (,), dashes (—), ellipsis (...)
- Write numbers as digits where clear
- Natural language formatting
    `
  };

  const ssmlGuide = includeSSML ? `
SSML FORMATTING GUIDE:
1. EMPHASIS: <emphasis level="strong">important word</emphasis>
2. BREAK: <break time="500ms"/> (half second pause)
3. PROSODY: <prosody rate="slow">slower speaking</prosody>
4. PHONEME: <phoneme alphabet="ipa" ph="təˈməˌtō">tomato</phoneme>
5. SENTENCE: <s>This is a complete sentence.</s>
    ` : '';

  const audioTagGuide = includeAudioTags ? `
AUDIO TAGS GUIDE (ElevenLabs v3):
Format: [instruction: value] placed inline in script
Emotion Tags: [emotion: sad], [emotion: happy], [emotion: excited]
Delivery Tags: [delivery: formal], [delivery: casual], [delivery: whisper]
Pace Tags: [pace: slow], [pace: normal], [pace: fast]
Example: "This is important [emphasis], so listen carefully [delivery: formal]."
    ` : '';

  return `
================================================================================
TEXT-TO-SPEECH SCRIPT CONVERSION MASTER PROMPT
================================================================================

OBJECTIVE: Convert the following content idea into a TTS-optimized script that:
✓ Sounds natural and engaging when read aloud
✓ Has proper pacing and pauses for comprehension
✓ Emphasizes key points effectively
✓ Is ready to copy-paste directly into ${platform.toUpperCase()}
✓ Maximizes audio quality and listener engagement
✓ Takes approximately ${audioLength} to deliver

================================================================================
TARGET CONFIGURATION
================================================================================
Platform: ${platform.toUpperCase()}
Voice Style: ${voiceStyle}
Target Audience: ${targetAudience}
Desired Length: ${audioLength}
Include SSML: ${includeSSML ? 'YES' : 'NO'}
Include Audio Tags: ${includeAudioTags ? 'YES' : 'NO'}
Emphasize Key Points: ${emphasizeKeypoints ? 'YES' : 'NO'}
Include Pause Guides: ${addPauseGuides ? 'YES' : 'NO'}

================================================================================
PLATFORM-SPECIFIC OPTIMIZATION
================================================================================
${platformGuides[platform]}

${ssmlGuide}

${audioTagGuide}

================================================================================
TTS FORMATTING BEST PRACTICES
================================================================================
1. PUNCTUATION FOR NATURAL PAUSES:
   • Period (.) = Long pause, falling tone (ends idea)
   • Comma (,) = Short pause, slight tone shift (continues thought)
   • Question mark (?) = Rising tone, medium pause
   • Exclamation mark (!) = Emphasis, excitement
   • Dash (—) = Thoughtful pause, dramatic effect
   • Ellipsis (...) = Trailing thought, suspenseful pause

2. SENTENCE STRUCTURE:
   ✓ Keep sentences 15-20 words maximum
   ✓ Use active voice (more engaging)
   ✓ Use contractions (sounds more conversational)
   ✓ Avoid complex nested clauses
   ✓ Break long thoughts into multiple sentences

3. NUMBERS & ABBREVIATIONS:
   ${platform === 'google' 
     ? '✓ Write out all numbers: "one million" not "1M"\n   ✓ Spell out abbreviations: "CEO" → "see-ee-oh"'
     : '✓ Can use digits or written form\n   ✓ Abbreviations auto-detected by most TTS'}

4. EMPHASIS STRATEGY:
   ${includeAudioTags 
     ? '• Use [emphasis] tags for key points\n   • Use [delivery: formal] for serious content\n   • Use [emotion: excited] for important wins'
     : '• Use SSML <emphasis> tags\n   • Use CAPITALIZATION for subtle emphasis\n   • Use punctuation (!) for vocal excitement'}

5. PACING GUIDANCE:
   ${addPauseGuides 
     ? '• [PAUSE: 0.5s] = Brief pause for emphasis\n   • [PAUSE: 1s] = Natural breath/idea separation\n   • [PAUSE: 2s] = Dramatic pause for impact'
     : '• Use period + line break for natural pause\n   • Use <break time="500ms"/> for precise control\n   • Multiple periods (.... ) for longer pauses'}

6. CONVERSATION & ENGAGEMENT:
   • Use "you" and "your" (makes it personal)
   • Add rhetorical questions (engages listener)
   • Use active, dynamic verbs
   • Avoid passive voice
   • Include conversational filler: "So here's the thing..."

7. COMMON MISTAKES TO AVOID:
   ✗ NEVER: "Check out this link: https://example.com/..."
   ✓ INSTEAD: "Visit example dot com forward slash something"
   
   ✗ NEVER: "The ROI is 300% YoY"
   ✓ INSTEAD: "The return on investment is three hundred percent year over year"
   
   ✗ NEVER: Bullet points without context
   ✓ INSTEAD: Convert bullets to flowing narrative

================================================================================
CONTENT IDEA TO CONVERT
================================================================================
${originalScript}

================================================================================
YOUR TASK
================================================================================
1. ✓ Convert the content idea into a TTS-optimized script
2. ✓ Apply ${platform.toUpperCase()} formatting standards
3. ✓ Use "${voiceStyle}" voice style throughout
4. ✓ Target audio length of approximately ${audioLength}
${emphasizeKeypoints ? '5. ✓ Emphasize key points strategically' : ''}
${addPauseGuides ? '6. ✓ Add pause guides for dramatic effect' : ''}
${includeSSML ? '7. ✓ Include SSML tags for precision control' : ''}
${includeAudioTags ? '8. ✓ Include Audio Tags for expressive delivery' : ''}
9. ✓ Make it sound natural and engaging
10. ✓ Ensure it's ready for immediate copy-paste
11. ✓ ENTIRE OUTPUT MUST BE IN BAHASA INDONESIA

================================================================================
OUTPUT FORMAT (COPY-PASTE READY)
================================================================================
The output should be:
1. CLEAN TEXT (no meta-commentary, no headers)
2. PROPERLY FORMATTED (with SSML/Audio Tags if requested)
3. READY TO PASTE (can directly copy into ${platform.toUpperCase()})
4. INCLUDES PRONUNCIATION GUIDES (for difficult words)
5. OPTIMIZED FOR DURATION (approximately ${audioLength})

Format structure:
- Start with engaging hook (first 3 seconds)
- Clear narrative flow
- Strategic emphasis placement
- Natural pause points
- Strong closing (last 5 seconds)

================================================================================
FINAL INSTRUCTIONS
================================================================================
1. COPY-PASTE READY: Output should be immediately usable in ${platform.toUpperCase()}
2. NO MARKDOWN: Use only ${includeSSML ? 'SSML formatting' : 'natural punctuation'}
3. NO EXPLANATIONS: Output is the script itself, no meta-commentary
4. NATURAL FLOW: Reads like a real person speaking, not robotic
5. OPTIMIZED FOR "${voiceStyle.toUpperCase()}" STYLE
6. DURATION TARGET: Approximately ${audioLength}
7. ENGAGING HOOK: First 3 seconds grab attention
8. STRONG CLOSING: Final 5 seconds drive action/engagement
9. PLATFORM-NATIVE: Leverages ${platform.toUpperCase()} capabilities fully
10. QUALITY FIRST: Every word serves a purpose
11. BAHASA INDONESIA: Entire output in Bahasa Indonesia

Begin conversion now. Output ONLY the converted TTS script, ready to copy-paste.
================================================================================
`.trim();
};

/**
 * Get platform-specific expansion prompt using Master Viral Framework
 */
export const getPlatformExpansionPrompt = (idea: { title: string; description: string; pillar: string }, platform: Platform): string => {
  // Special handling for TTS Script - use TTS conversion prompt
  if (platform === 'TTS_Script') {
    // Format idea content for TTS conversion
    const ideaContent = `${idea.title}\n\n${idea.description}\n\nPillar: ${idea.pillar}`;
    return getTTSConversionPrompt(ideaContent, {
      platform: 'generic', // Default to generic for maximum compatibility
      voiceStyle: 'casual',
      targetAudience: 'General audience',
      audioLength: '2m',
      includeSSML: false,
      includeAudioTags: false,
      emphasizeKeypoints: true,
      addPauseGuides: true
    });
  }
  
  const platformInfo = PLATFORM_CHARACTERISTICS[platform];
  
  if (!platformInfo) {
    // Fallback to generic
    return getPlatformExpansionPrompt(idea, 'Generic');
  }
  
  // Universal Viral Framework Elements
  const universalFramework = `
================================================================================
UNIVERSAL VIRAL MECHANICS (Applied to ${platformInfo.name})
================================================================================

Your content MUST include ALL of these elements:

1. HOOK STRATEGY (First 3-10 seconds or opening line)
   • Mechanism: Pattern interrupt (visual, text, audio, or behavioral)
   • Goal: Stop scroll/reading → Make person pay attention
   • ${platformInfo.name}-Specific: ${platformInfo.hook}
   • Examples: ${platformInfo.viralElements.slice(0, 3).join(', ')}

2. CURIOSITY LOOP (Next 10-30 seconds or first paragraph)
   • Mechanism: Setup → Build → Delivery → Value statement
   • Goal: Create FOMO / Make them want to continue
   • Why this matters to audience: Clear within first 10% of content

3. RETENTION ENGAGEMENT (Maintain throughout)
   • Mechanism: Change format/visuals/topic every 3-5 seconds (for video) or every paragraph (for text)
   • Goal: Prevent drop-off, signal algorithm that content is valuable
   • Target retention rate: ${platformInfo.viralElements.find(e => e.includes('retention') || e.includes('impressions')) || '70%+ watch/read through rate'}

4. EMOTIONAL RESONANCE (Thread through entire piece)
   • Relatability: Audience sees themselves ("That's me")
   • Aspirational: Content shows what's possible ("I want this")
   • Validation: Confirms what audience believes ("I knew it")
   • Surprise: Reveals something unexpected ("I didn't know this")

5. SHAREABILITY ENGINEERING (Designed-in social spread)
   • Quotability: Contains memorable, repeatable phrases
   • Visual clarity: Ideas are clear at a glance
   • Format native: Made FOR this platform, not adapted FROM another
   • No friction: Minimal barriers to sharing/commenting/engaging

6. AUTHORITY SIGNALS (Credibility in pocket)
   • Data point: Specific stat, research, or analyzed data
   • Experience indicator: Years of practice, credible background
   • Social proof: Others believe/do this
   • Unique perspective: Angle nobody else is saying

7. ENGAGEMENT PROMPTS (Platform-native calls-to-action)
   • Primary: ${platformInfo.cta}
   • Secondary: Encourage comments, shares, saves
   • Tertiary: Organic question that invites response
`;

  const prompt = `
================================================================================
MASTER VIRAL CONTENT PROMPT - ${platformInfo.name.toUpperCase()}
================================================================================

OBJECTIVE: Create ${platformInfo.name} content optimized for 1M+ impressions using universal viral mechanics + platform-specific optimization.

${universalFramework}

================================================================================
${platformInfo.name.toUpperCase()}-SPECIFIC OPTIMIZATION
================================================================================

PLATFORM DETAILS:
• Format: ${platformInfo.format}
• Optimal length: ${platformInfo.length}
• Tone: ${platformInfo.tone}
• Description: ${platformInfo.description}
${platform === 'X_Threads_Short' ? `
• ⚠️ OUTPUT FORMAT: SINGLE POST ONLY (NOT a thread)
  - Output must be ONE complete post/tweet
  - Maximum 280 characters total
  - Single paragraph format
  - NO numbering, NO multiple posts
` : ''}
${platform === 'X_Threads_Thread' ? `
• ⚠️ OUTPUT FORMAT: THREAD FORMAT (multiple posts)
  - Output must be multiple numbered posts/tweets
  - Format: "1/7", "2/7", etc. or line breaks
  - Each post 200-280 characters
` : ''}

CONTENT STRUCTURE (Step-by-step blueprint):
${platformInfo.structure.map((s, i) => `${i + 1}. ${s}`).join('\n')}
${platform === 'X_Threads_Short' ? `
⚠️ REMINDER: This is a SINGLE POST format. All elements (hook + proof + CTA) must fit in ONE post (max 280 chars). Do NOT create multiple posts.
` : ''}

VIRAL ELEMENTS TO INCLUDE:
${platformInfo.viralElements.map((e, i) => `• ${e}`).join('\n')}

CALL-TO-ACTION STRATEGY:
${platformInfo.cta}

EXAMPLES OF VIRAL ${platformInfo.name.toUpperCase()} CONTENT:
${platformInfo.examples}

================================================================================
CONTENT IDEA DETAILS
================================================================================

Title: ${idea.title}
Description: ${idea.description}
Pillar: ${idea.pillar}

================================================================================
YOUR TASK
================================================================================

Create ${platformInfo.name} content that:

1. ✓ Follows the Universal Viral Mechanics (all 7 elements above)
2. ✓ Is optimized specifically for ${platformInfo.name} format and audience
3. ✓ Uses the content structure provided (sections above)
4. ✓ Leverages all native ${platformInfo.name} features
5. ✓ Includes ${platformInfo.name}-native visuals/formatting elements
6. ✓ Targets high engagement/retention (${platformInfo.viralElements.find(e => e.includes('%') || e.includes('impressions')) || '1M+ impressions'})
7. ✓ Feels authentic to ${platformInfo.name} culture (not forced)
8. ✓ Has high probability of reaching viral benchmarks
9. ✓ Includes clear ${platformInfo.name}-appropriate CTA
10. ✓ ENTIRE OUTPUT MUST BE IN BAHASA INDONESIA

================================================================================
CRITICAL INSTRUCTIONS
================================================================================

1. Write content in Bahasa Indonesia throughout
2. Make it feel native to ${platformInfo.name} (culture, norms, expectations)
3. Include all 7 universal viral mechanics naturally (not forced)
4. Use ${platformInfo.name}-specific formatting/features in final output
5. Output ONLY the final content (no meta-commentary, no section labels unless native to platform)
6. Make it ready-to-publish with no edits needed
7. Target audience should feel: This is EXACTLY what I need right now
8. Do not include title or headings unless specifically needed for ${platformInfo.name} format
9. ⚠️ CRITICAL: DO NOT include any metadata, analysis, character counts, hook analysis, proof breakdown, or suggested add-ons in your output
10. ⚠️ CRITICAL: Output ONLY the pure content text - no explanations, no analysis, no metadata
11. ⚠️ CRITICAL: Remove any markdown formatting, asterisks, or explanatory text from final output
${platform === 'X_Threads_Short' ? `
12. ⚠️ CRITICAL FOR X & THREADS (SHORT/QUOTE POST): 
   • Output MUST be EXACTLY ONE SINGLE POST/TWEET only (NOT a thread)
   • Maximum 280 characters total (aim for 100-200 characters for optimal engagement)
   • DO NOT create multiple posts/tweets
   • DO NOT number posts (1/2, 2/2, etc.)
   • DO NOT create continuation posts
   • Output should be a complete, standalone single post that delivers hook + proof + CTA in ONE post
   • Format: Single paragraph/line of text, ready to copy-paste directly into X/Twitter or Threads
   • Example format: "Hook question? Proof detail here. Actionable insight. CTA or question."
   • NO metadata, NO character count, NO analysis - ONLY the post text itself
` : ''}
${platform === 'X_Threads_Thread' ? `
9. ⚠️ CRITICAL FOR X & THREADS (THREAD POST):
   • Output MUST be formatted as a THREAD with multiple numbered posts/tweets
   • Format each post with clear numbering: "1/7", "2/7", etc. or use line breaks to separate posts
   • Each post should be 200-280 characters (thread format)
   • First post is the hook, middle posts build the narrative, last post is the CTA
   • Output should be clearly structured as a thread ready to post sequentially
` : ''}

================================================================================
`;

  return prompt.trim();
};

