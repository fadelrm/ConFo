<?php
/**
 * Plugin Name: Content Forge AI
 * Plugin URI: https://yourwebsite.com/content-forge-ai
 * Description: AI-powered content creation tool with ideation, curation, expansion, image generation, and AI Brain features.
 * Version: 1.0.0
 * Author: Your Name
 * Author URI: https://yourwebsite.com
 * License: GPL v2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: content-forge-ai
 * Domain Path: /languages
 * Requires at least: 5.0
 * Requires PHP: 7.4
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('CFAI_VERSION', '1.0.0');
define('CFAI_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('CFAI_PLUGIN_URL', plugin_dir_url(__FILE__));
define('CFAI_PLUGIN_BASENAME', plugin_basename(__FILE__));

/**
 * Main plugin class
 */
class Content_Forge_AI {
    
    /**
     * Singleton instance
     */
    private static $instance = null;
    
    /**
     * Get singleton instance
     */
    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Constructor
     */
    private function __construct() {
        $this->init_hooks();
    }
    
    /**
     * Initialize hooks
     */
    private function init_hooks() {
        // Activation/Deactivation hooks
        register_activation_hook(__FILE__, array($this, 'activate'));
        register_deactivation_hook(__FILE__, array($this, 'deactivate'));
        
        // Admin hooks
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('admin_init', array($this, 'register_settings'));
        
        // Enqueue scripts and styles (conditionally)
        add_action('wp_enqueue_scripts', array($this, 'maybe_enqueue_frontend_assets'));
        add_action('admin_enqueue_scripts', array($this, 'enqueue_admin_assets'));
        
        // REST API
        add_action('rest_api_init', array($this, 'register_rest_routes'));
        
        // Shortcode
        add_shortcode('content_forge_ai', array($this, 'render_shortcode'));
    }
    
    /**
     * Plugin activation
     */
    public function activate() {
        // Create default options
        if (!get_option('cfai_gemini_api_key')) {
            add_option('cfai_gemini_api_key', '');
        }
        
        // Flush rewrite rules
        flush_rewrite_rules();
    }
    
    /**
     * Plugin deactivation
     */
    public function deactivate() {
        flush_rewrite_rules();
    }
    
    /**
     * Add admin menu
     */
    public function add_admin_menu() {
        add_menu_page(
            __('Content Forge AI', 'content-forge-ai'),
            __('Content Forge AI', 'content-forge-ai'),
            'manage_options',
            'content-forge-ai',
            array($this, 'render_settings_page'),
            'dashicons-edit',
            30
        );
        
        add_submenu_page(
            'content-forge-ai',
            __('Settings', 'content-forge-ai'),
            __('Settings', 'content-forge-ai'),
            'manage_options',
            'content-forge-ai-settings',
            array($this, 'render_settings_page')
        );
    }
    
    /**
     * Register settings
     */
    public function register_settings() {
        register_setting('cfai_settings', 'cfai_gemini_api_key', array(
            'type' => 'string',
            'sanitize_callback' => 'sanitize_text_field',
            'default' => ''
        ));
    }
    
    /**
     * Render settings page
     */
    public function render_settings_page() {
        if (!current_user_can('manage_options')) {
            return;
        }
        
        // Save settings
        if (isset($_POST['cfai_save_settings']) && check_admin_referer('cfai_settings_nonce')) {
            update_option('cfai_gemini_api_key', sanitize_text_field($_POST['cfai_gemini_api_key']));
            echo '<div class="notice notice-success"><p>' . __('Settings saved!', 'content-forge-ai') . '</p></div>';
        }
        
        $api_key = get_option('cfai_gemini_api_key', '');
        ?>
        <div class="wrap">
            <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
            <form method="post" action="">
                <?php wp_nonce_field('cfai_settings_nonce'); ?>
                <table class="form-table">
                    <tr>
                        <th scope="row">
                            <label for="cfai_gemini_api_key"><?php _e('Gemini API Key', 'content-forge-ai'); ?></label>
                        </th>
                        <td>
                            <input type="password" 
                                   id="cfai_gemini_api_key" 
                                   name="cfai_gemini_api_key" 
                                   value="<?php echo esc_attr($api_key); ?>" 
                                   class="regular-text" 
                                   placeholder="Enter your Google Gemini API key">
                            <p class="description">
                                <?php _e('Get your API key from <a href="https://makersuite.google.com/app/apikey" target="_blank">Google AI Studio</a>', 'content-forge-ai'); ?>
                            </p>
                        </td>
                    </tr>
                </table>
                <?php submit_button(__('Save Settings', 'content-forge-ai'), 'primary', 'cfai_save_settings'); ?>
            </form>
            
            <hr>
            
            <h2><?php _e('Usage', 'content-forge-ai'); ?></h2>
            <p><?php _e('Add the Content Forge AI app to any page or post using the shortcode:', 'content-forge-ai'); ?></p>
            <code>[content_forge_ai]</code>
            <p><?php _e('Or create a dedicated page and add the shortcode to display the full application.', 'content-forge-ai'); ?></p>
        </div>
        <?php
    }
    
    /**
     * Maybe enqueue frontend assets (check if shortcode is used)
     */
    public function maybe_enqueue_frontend_assets() {
        global $post;
        
        // Check if shortcode is used in current post/page
        if (is_a($post, 'WP_Post') && has_shortcode($post->post_content, 'content_forge_ai')) {
            $this->enqueue_frontend_assets();
        }
        
        // Also check widgets/blocks
        if (is_active_widget(false, false, 'text', true) || is_active_widget(false, false, 'custom_html', true)) {
            $widget_text = get_option('widget_text');
            if (is_array($widget_text)) {
                foreach ($widget_text as $widget) {
                    if (isset($widget['text']) && has_shortcode($widget['text'], 'content_forge_ai')) {
                        $this->enqueue_frontend_assets();
                        break;
                    }
                }
            }
        }
    }
    
    /**
     * Enqueue frontend assets
     */
    public function enqueue_frontend_assets() {
        $build_dir = CFAI_PLUGIN_DIR . 'assets/build';
        $build_url = CFAI_PLUGIN_URL . 'assets/build';
        
        // Check if build directory exists
        if (!is_dir($build_dir)) {
            return;
        }
        
        // Find CSS files
        $css_files = glob($build_dir . '/css/*.css');
        if (!empty($css_files)) {
            $css_file = basename(end($css_files));
            wp_enqueue_style(
                'cfai-frontend',
                $build_url . '/css/' . $css_file,
                array(),
                CFAI_VERSION
            );
        }
        
        // Find JS files
        $js_files = glob($build_dir . '/js/*.js');
        if (!empty($js_files)) {
            // Find the main entry JS file (usually starts with 'index')
            $main_js = null;
            foreach ($js_files as $file) {
                if (strpos(basename($file), 'index') === 0) {
                    $main_js = basename($file);
                    break;
                }
            }
            
            // If no index file found, use the first JS file
            if (!$main_js) {
                $main_js = basename(end($js_files));
            }
            
            wp_enqueue_script(
                'cfai-frontend',
                $build_url . '/js/' . $main_js,
                array(),
                CFAI_VERSION,
                true
            );
            
            // Localize script for WordPress REST API
            wp_localize_script('cfai-frontend', 'wpApiSettings', array(
                'root' => esc_url_raw(rest_url('content-forge-ai/v1/')),
                'nonce' => wp_create_nonce('wp_rest'),
            ));
        }
        
        // Enqueue Google Fonts
        wp_enqueue_style(
            'cfai-google-fonts',
            'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Lexend:wght@700&display=swap',
            array(),
            null
        );
        
        // Enqueue Tailwind CSS from CDN
        wp_add_inline_script('cfai-frontend', '
            if (typeof tailwindcss === "undefined") {
                var script = document.createElement("script");
                script.src = "https://cdn.tailwindcss.com";
                script.onload = function() {
                    if (window.tailwind) {
                        window.tailwind.config = {
                            darkMode: "class",
                            theme: {
                                extend: {
                                    colors: {
                                        primary: {
                                            "50": "#ecfdf5",
                                            "100": "#d1fae5",
                                            "200": "#a7f3d0",
                                            "300": "#6ee7b7",
                                            "400": "#34d399",
                                            "500": "#10b981",
                                            "600": "#059669",
                                            "700": "#047857",
                                            "800": "#065f46",
                                            "900": "#064e3b",
                                            "950": "#022c22"
                                        }
                                    },
                                    fontFamily: {
                                        sans: ["Inter", "sans-serif"],
                                        display: ["Lexend", "sans-serif"]
                                    }
                                }
                            }
                        };
                    }
                };
                document.head.appendChild(script);
            }
        ', 'before');
        
        // Add custom styles
        wp_add_inline_style('cfai-frontend', '
            ::-webkit-scrollbar {
                width: 8px;
                height: 8px;
            }
            ::-webkit-scrollbar-track {
                background: #f1f1f1;
                border-radius: 10px;
            }
            .dark ::-webkit-scrollbar-track {
                background: #2d3748;
            }
            ::-webkit-scrollbar-thumb {
                background: #888;
                border-radius: 10px;
            }
            ::-webkit-scrollbar-thumb:hover {
                background: #555;
            }
        ');
    }
    
    /**
     * Enqueue admin assets
     */
    public function enqueue_admin_assets($hook) {
        if (strpos($hook, 'content-forge-ai') === false) {
            return;
        }
        
        // Admin-specific styles if needed
    }
    
    /**
     * Register REST API routes
     */
    public function register_rest_routes() {
        $namespace = 'content-forge-ai/v1';
        
        // Generate Ideas
        register_rest_route($namespace, '/generate-ideas', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_generate_ideas'),
            'permission_callback' => '__return_true',
        ));
        
        // Expand Content
        register_rest_route($namespace, '/expand-content', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_expand_content'),
            'permission_callback' => '__return_true',
        ));
        
        // Rewrite with Persona
        register_rest_route($namespace, '/rewrite-persona', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_rewrite_persona'),
            'permission_callback' => '__return_true',
        ));
        
        // Format Twitter Thread
        register_rest_route($namespace, '/format-twitter-thread', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_format_twitter_thread'),
            'permission_callback' => '__return_true',
        ));
        
        // Format Single Tweet
        register_rest_route($namespace, '/format-single-tweet', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_format_single_tweet'),
            'permission_callback' => '__return_true',
        ));
        
        // Generate Image
        register_rest_route($namespace, '/generate-image', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_generate_image'),
            'permission_callback' => '__return_true',
        ));
        
        // Rephrase Content
        register_rest_route($namespace, '/rephrase-content', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_rephrase_content'),
            'permission_callback' => '__return_true',
        ));
        
        // Shorten Content
        register_rest_route($namespace, '/shorten-content', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_shorten_content'),
            'permission_callback' => '__return_true',
        ));
        
        // Expand Edited Content
        register_rest_route($namespace, '/expand-edited-content', array(
            'methods' => 'POST',
            'callback' => array($this, 'rest_expand_edited_content'),
            'permission_callback' => '__return_true',
        ));
    }
    
    
    /**
     * Include Gemini API handler
     */
    private function get_gemini_handler() {
        require_once CFAI_PLUGIN_DIR . 'includes/class-gemini-handler.php';
        return new CFAI_Gemini_Handler();
    }
    
    /**
     * REST: Generate Ideas
     */
    public function rest_generate_ideas($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $ideas = $handler->generate_content_ideas(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['pillars'] ?? '',
                $params['audience'] ?? '',
                $params['count'] ?? 5,
                $params['context'] ?? ''
            );
            
            return new WP_REST_Response(array('ideas' => $ideas), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Expand Content
     */
    public function rest_expand_content($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $content = $handler->expand_content(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['idea'] ?? array()
            );
            
            return new WP_REST_Response(array('content' => $content), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Rewrite with Persona
     */
    public function rest_rewrite_persona($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $content = $handler->rewrite_with_persona(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['content'] ?? '',
                $params['persona'] ?? array()
            );
            
            return new WP_REST_Response(array('content' => $content), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Format Twitter Thread
     */
    public function rest_format_twitter_thread($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $thread = $handler->format_as_twitter_thread(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['content'] ?? '',
                $params['options'] ?? array()
            );
            
            return new WP_REST_Response(array('thread' => $thread), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Format Single Tweet
     */
    public function rest_format_single_tweet($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $tweet = $handler->format_as_single_tweet(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['content'] ?? ''
            );
            
            return new WP_REST_Response(array('tweet' => $tweet), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Generate Image
     */
    public function rest_generate_image($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $image_data = $handler->generate_image(
                $params['prompt'] ?? '',
                $params['aspectRatio'] ?? '1:1'
            );
            
            return new WP_REST_Response(array('imageData' => $image_data), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Rephrase Content
     */
    public function rest_rephrase_content($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $content = $handler->rephrase_content(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['content'] ?? ''
            );
            
            return new WP_REST_Response(array('content' => $content), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Shorten Content
     */
    public function rest_shorten_content($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $content = $handler->shorten_content(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['content'] ?? ''
            );
            
            return new WP_REST_Response(array('content' => $content), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * REST: Expand Edited Content
     */
    public function rest_expand_edited_content($request) {
        $handler = $this->get_gemini_handler();
        $params = $request->get_json_params();
        
        try {
            $content = $handler->expand_edited_content(
                $params['model'] ?? 'gemini-2.5-flash',
                $params['content'] ?? ''
            );
            
            return new WP_REST_Response(array('content' => $content), 200);
        } catch (Exception $e) {
            return new WP_Error('api_error', $e->getMessage(), array('status' => 500));
        }
    }
    
    /**
     * Render shortcode
     */
    public function render_shortcode($atts) {
        $atts = shortcode_atts(array(), $atts, 'content_forge_ai');
        
        // Ensure assets are enqueued
        $this->enqueue_frontend_assets();
        
        return '<div id="content-forge-ai-root"></div>';
    }
}

// Initialize plugin
Content_Forge_AI::get_instance();

