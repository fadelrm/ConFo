import React, { useState } from 'react';
import * as openRouterService from '../services/openRouterService';
import Spinner from './common/Spinner';
import { handleTextFieldKeyDown } from '../utils/textFieldUtils';

interface ImageGenerationPanelProps {
  onSave: (prompt: string, imageUrl: string) => void;
  onApiError: (error: any) => void;
}

const WizardFormRow: React.FC<{ label: string; children: React.ReactNode; }> = ({ label, children }) => (
    <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
        {children}
    </div>
);

const ImageGenerationPanel: React.FC<ImageGenerationPanelProps> = ({ onSave, onApiError }) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [showWizard, setShowWizard] = useState(false);

  // State for the prompt wizard
  const [wizardData, setWizardData] = useState({
    content: '',
    headline: '',
    subheadline: '',
    audience: '',
    goal: 'educational',
    platform: 'instagram',
    color: 'blue',
    tone: 'clean and minimal',
    stylemode: 'literal',
    visualstyle: '3d render',
    attribution: '',
  });

  const handleWizardChange = (field: keyof typeof wizardData, value: string) => {
    setWizardData(prev => ({ ...prev, [field]: value }));
  };

  const generateWizardPrompt = () => {
    const { content, headline, subheadline, audience, goal, platform, color, tone, visualstyle, stylemode, attribution } = wizardData;

    if (!content.trim() || !audience.trim()) {
        onApiError({ message: "Wizard requires at least 'Main Idea' and 'Target Audience'." });
        return;
    }

    const lang = `If visual result content text, text must be in Bahasa Indonesia.`;
    const attributionLine = attribution ? `Include small attribution text in the corner: "${attribution}".` : '';
    
    // Updated: Use "context" instead of "message"
    const promptBody = stylemode === "literal"
        ? `Create a visual that illustrates the following context: "${content}".`
        : `Create a visual that represents the core idea of: "${content}" without using full text. Use metaphor, symbolic elements, or scenes to convey the message.`;
    
    // Add headline and subheadline to prompt if provided
    const headlineLine = headline.trim() ? `Headline: "${headline}".` : '';
    const subheadlineLine = subheadline.trim() ? `Subheadline: "${subheadline}".` : '';
    
    const styleLine = visualstyle ? `Visual style: ${visualstyle}.` : '';
    const toneLine = tone ? `Tone: ${tone}.` : '';

    let expressionLine = "";
    if (goal === "emotional" && tone.includes("soft")) {
        expressionLine = "Use warm lighting and a subtle, empathetic expression.";
    }

    let framingLine = "";
    if (platform === "instagram" && goal === "scrollstopper") {
        framingLine = "Use centered subject with bold background to attract attention.";
    }
    
    const sizeMap: { [key: string]: string } = {
        '1:1': 'Square (1:1)',
        '16:9': 'Landscape (16:9)',
        '9:16': 'Vertical (9:16)',
        '4:3': 'Standard (4:3)',
        '3:4': 'Tall (3:4)'
    };
    const size = sizeMap[aspectRatio] || 'Square (1:1)';


    const finalPrompt = [
        promptBody,
        headlineLine,
        subheadlineLine,
        `Target audience: ${audience}.`,
        `Goal: ${goal}.`,
        `Platform: ${platform}.`,
        `Color theme: ${color}.`,
        `Size: ${size}.`,
        styleLine,
        toneLine,
        expressionLine,
        framingLine,
        attributionLine,
        lang
    ].filter(Boolean).join("\n");

    setPrompt(finalPrompt);
    setShowWizard(false); // Hide wizard after generating
  };


  const handleGenerate = async () => {
    if (!prompt.trim()) {
      onApiError({ message: 'Please enter a prompt for the image.' });
      return;
    }
    setIsLoading(true);
    setGeneratedImage(null);
    try {
      // Use OpenRouter API (DALL-E 3 / ChatGPT 5 Imagen Mini) via backend proxy
      // Backend automatically uses OpenRouter if OPENROUTER_API_KEY is configured
      const imageBytes = await openRouterService.generateImage(prompt, aspectRatio);
      const imageUrl = `data:image/jpeg;base64,${imageBytes}`;
      setGeneratedImage(imageUrl);
    } catch (error: any) {
      // Provide helpful error message
      const errorMsg = error.message || 'Unknown error occurred';
      
      // Check if it's an API key error
      if (errorMsg.includes('API key') || errorMsg.includes('not found')) {
        onApiError({ 
          message: 'OpenRouter API key not found for image generation. Please add your OpenRouter API key in Settings → OpenRouter API Key. Image generation uses GPT-5 Image Mini via OpenRouter.' 
        });
      } else {
        onApiError({ message: errorMsg });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (generatedImage && prompt) {
        onSave(prompt, generatedImage);
        // Optionally clear the state after saving
        setGeneratedImage(null);
        setPrompt('');
    }
  };
  
  const commonInputClass = "w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-pink-500";


  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Side: Controls */}
        <div className="p-8 space-y-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center space-x-3">
                <div className="p-2 bg-pink-100 dark:bg-pink-900/50 rounded-lg text-pink-600 dark:text-pink-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <div>
                    <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Generate an Image</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Describe the image you want to create.</p>
                </div>
            </div>

            <div>
                <label htmlFor="image-prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Prompt
                </label>
                <textarea
                    id="image-prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleTextFieldKeyDown}
                    placeholder="e.g., A futuristic cityscape at sunset, neon lights, flying cars..."
                    rows={8}
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
                />
            </div>
            
            <div>
                <label htmlFor="aspect-ratio" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Aspect Ratio
                </label>
                <select
                    id="aspect-ratio"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                    <option value="1:1">Square (1:1)</option>
                    <option value="16:9">Landscape (16:9)</option>
                    <option value="9:16">Portrait (9:16)</option>
                    <option value="4:3">Standard (4:3)</option>
                    <option value="3:4">Tall (3:4)</option>
                </select>
            </div>
            
            <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="w-full flex items-center justify-center gap-2 bg-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-600 transition-colors disabled:bg-pink-300 disabled:cursor-not-allowed"
                >
                {isLoading ? <Spinner className="w-5 h-5" /> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>}
                Generate Image
            </button>
        </div>

        {/* Right Side: Results */}
        <div className="bg-white dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center p-4 min-h-[400px]">
            {isLoading ? (
                <>
                    <Spinner className="w-12 h-12 text-pink-500" />
                    <h3 className="mt-4 text-lg font-bold font-display text-slate-900 dark:text-white">Creating your image...</h3>
                    <p className="mt-1 text-slate-500 text-center">This can take a moment. Please wait.</p>
                </>
            ) : generatedImage ? (
                <div className="w-full h-full flex flex-col">
                    <img src={generatedImage} alt="Generated content" className="rounded-lg object-contain w-full h-full flex-grow mb-4" />
                    <button
                        onClick={handleSave}
                        className="w-full flex items-center justify-center gap-2 bg-accent-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-accent-600 transition-colors"
                    >
                         Save to Library
                    </button>
                </div>
            ) : (
                <>
                    <div className="mx-auto h-16 w-16 text-slate-400 bg-slate-200 dark:bg-slate-700 rounded-2xl flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <h3 className="mt-4 text-xl font-bold font-display text-slate-900 dark:text-white">Your generated image will appear here</h3>
                    <p className="mt-2 text-slate-500">Fill out the form to get started.</p>
                </>
            )}
        </div>
      </div>
       
      {/* Prompt Wizard Section */}
      <div className="mt-8">
        <button 
            onClick={() => setShowWizard(!showWizard)}
            className="w-full flex items-center justify-center gap-3 text-sm font-semibold py-3 px-4 rounded-xl border-2 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
             <span className="text-lg">✨</span>
             {showWizard ? 'Hide Prompt Wizard' : 'Show Prompt Wizard'}
        </button>
        
        {showWizard && (
            <div className="mt-4 p-8 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 animate-fade-in-up">
                 <div className="text-center mb-6">
                    <h3 className="text-xl font-bold font-display">Prompt Wizard</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Fill out the fields below to construct a detailed prompt.</p>
                </div>

                <WizardFormRow label="📝 Main Idea / Content">
                    <textarea value={wizardData.content} onChange={e => handleWizardChange('content', e.target.value)} rows={2} className={commonInputClass} placeholder="Describe the main concept or idea for the image" />
                </WizardFormRow>
                <WizardFormRow label="📰 Headline">
                    <input type="text" value={wizardData.headline} onChange={e => handleWizardChange('headline', e.target.value)} className={commonInputClass} placeholder="e.g., Transform Your Business Today" />
                </WizardFormRow>
                <WizardFormRow label="📄 Subheadline">
                    <input type="text" value={wizardData.subheadline} onChange={e => handleWizardChange('subheadline', e.target.value)} className={commonInputClass} placeholder="e.g., Discover the power of AI-driven solutions" />
                </WizardFormRow>
                <WizardFormRow label="👥 Target Audience">
                    <input type="text" value={wizardData.audience} onChange={e => handleWizardChange('audience', e.target.value)} className={commonInputClass} placeholder="e.g., Startup founders" />
                </WizardFormRow>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <WizardFormRow label="🎯 Visual Goal">
                         <select value={wizardData.goal} onChange={e => handleWizardChange('goal', e.target.value)} className={commonInputClass}>
                            <option value="educational">Educational</option>
                            <option value="emotional">Emotional</option>
                            <option value="persuasive">Persuasive</option>
                            <option value="viral">Viral</option>
                            <option value="branding">Branding</option>
                            <option value="scrollstopper">Scroll-Stopper</option>
                            <option value="ads">Visual for Ads</option>
                            <option value="storytelling">Visual Storytelling</option>
                            <option value="productpromo">Product Promotion</option>
                            <option value="cta">Visual Call-to-Action</option>
                            <option value="landingsection">Landing Page Section</option>
                        </select>
                    </WizardFormRow>
                    <WizardFormRow label="📱 Target Platform">
                         <select value={wizardData.platform} onChange={e => handleWizardChange('platform', e.target.value)} className={commonInputClass}>
                            <option value="instagram">Instagram Feed / Carousel</option>
                            <option value="tiktok">TikTok / Reels</option>
                            <option value="facebookads">Facebook & Instagram Ads</option>
                            <option value="landingpage">Landing Page Website</option>
                            <option value="whatsapp">WhatsApp Story / Broadcast</option>
                            <option value="youtube">YouTube Thumbnail / Community</option>
                            <option value="linkedin">LinkedIn Post</option>
                        </select>
                    </WizardFormRow>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <WizardFormRow label="🎨 Dominant Color">
                         <select value={wizardData.color} onChange={e => handleWizardChange('color', e.target.value)} className={commonInputClass}>
                            <option value="red">Red</option>
                            <option value="blue">Blue</option>
                            <option value="green">Green</option>
                            <option value="yellow">Yellow</option>
                            <option value="black">Black</option>
                            <option value="white">White</option>
                            <option value="purple">Purple</option>
                            <option value="orange">Orange</option>
                        </select>
                    </WizardFormRow>
                    <WizardFormRow label="🧠 Visual Tone">
                        <select value={wizardData.tone} onChange={e => handleWizardChange('tone', e.target.value)} className={commonInputClass}>
                            <option value="soft and warm">Soft and Warm</option>
                            <option value="dramatic and bold">Dramatic and Bold</option>
                            <option value="cheerful and vibrant">Cheerful and Vibrant</option>
                            <option value="bold and striking">Bold and Striking</option>
                            <option value="dark and mysterious">Dark and Mysterious</option>
                            <option value="clean and minimal">Clean and Minimal</option>
                            <option value="moody and emotional">Moody and Emotional</option>
                            <option value="playful and fun">Playful and Fun</option>
                            <option value="elegant and luxurious">Elegant and Luxurious</option>
                            <option value="futuristic and sleek">Futuristic and Sleek</option>
                        </select>
                    </WizardFormRow>
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <WizardFormRow label="🔲 Style Mode">
                         <select value={wizardData.stylemode} onChange={e => handleWizardChange('stylemode', e.target.value)} className={commonInputClass}>
                            <option value="literal">Literal (Directly illustrates content)</option>
                            <option value="interpretative">Interpretative (Symbolic / Metaphorical)</option>
                        </select>
                    </WizardFormRow>
                    <WizardFormRow label="🎨 Visual Style">
                        <select value={wizardData.visualstyle} onChange={e => handleWizardChange('visualstyle', e.target.value)} className={commonInputClass}>
                            <option value="3d render">3D Render</option>
                            <option value="flat illustration">Flat Illustration</option>
                            <option value="realistic photo">Realistic Photo</option>
                            <option value="sketch">Sketch / Hand-drawn</option>
                            <option value="watercolor">Watercolor Painting</option>
                            <option value="anime">Anime / Cartoon</option>
                            <option value="minimalist">Minimalist</option>
                            <option value="isometric">Isometric</option>
                            <option value="vintage">Vintage / Retro</option>
                            <option value="collage">Digital Collage</option>
                            <option value="papercut">Papercut / Layered</option>
                            <option value="cyberpunk">Cyberpunk / Neon</option>
                        </select>
                    </WizardFormRow>
                </div>
                <WizardFormRow label="✍️ Attribution (Optional)">
                    <input type="text" value={wizardData.attribution} onChange={e => handleWizardChange('attribution', e.target.value)} className={commonInputClass} placeholder="e.g., @yourbrand" />
                </WizardFormRow>

                 <div className="flex gap-3">
                    <button 
                        onClick={generateWizardPrompt} 
                        className="flex-1 flex items-center justify-center gap-2 bg-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-600 transition-colors"
                    >
                        🎨 Generate & Use Prompt
                    </button>
                    <button 
                        onClick={async () => {
                            generateWizardPrompt();
                            // Auto-generate image after generating prompt
                            setTimeout(async () => {
                                if (prompt.trim()) {
                                    await handleGenerate();
                                }
                            }, 200);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-600 transition-colors"
                    >
                        🚀 Generate Prompt & Image
                    </button>
                </div>
            </div>
        )}
      </div>

    </div>
  );
};

export default ImageGenerationPanel;