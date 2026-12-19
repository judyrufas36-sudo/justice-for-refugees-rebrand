/**
 * J-RENO Website JavaScript
 * Modern, performance-optimized functionality
 * Author: Claude AI
 * Version: 1.0.0
 */

'use strict';

// ==========================================
// Global Variables and Configuration
// ==========================================

const CONFIG = {
    // Animation settings
    SCROLL_THRESHOLD: 100,
    COUNTER_DURATION: 2000,
    INTERSECTION_THRESHOLD: 0.1,
    DEBOUNCE_DELAY: 300,
    
    // API endpoints (placeholder)
    CONTACT_FORM_URL: '#',
    NEWSLETTER_URL: '#',
    
    // Element selectors
    SELECTORS: {
        navbar: '#navbar',
        navLinks: '.nav-link',
        mobileMenuBtn: '#mobileMenuBtn',
        mobileMenu: '#mobileMenu',
        mobileLinks: '.mobile-link',
        backToTop: '#backToTop',
        contactForm: '#contactForm',
        loadingScreen: '#loadingScreen',
        statsCounters: '[data-count]',
        scrollIndicator: '.scroll-indicator'
    }
};

// State management
const state = {
    isMenuOpen: false,
    hasScrolled: false,
    countersAnimated: false,
    currentSection: 'home'
};

// ==========================================
// Utility Functions
// ==========================================

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function to limit function calls
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Check if element is in viewport
 * @param {Element} element - Element to check
 * @returns {boolean} True if element is in viewport
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

/**
 * Smooth scroll to element
 * @param {string} targetId - ID of target element
 * @param {number} offset - Scroll offset in pixels
 */
function smoothScrollTo(targetId, offset = 80) {
    const target = document.querySelector(targetId);
    if (target) {
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

/**
 * Animate number counter
 * @param {Element} element - Counter element
 * @param {number} target - Target number
 * @param {number} duration - Animation duration
 */
function animateCounter(element, target, duration) {
    const start = parseInt(element.textContent) || 0;
    const increment = target / (duration / 16); // 60 FPS
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

/**
 * Add animation class when element enters viewport
 * @param {Element} element - Element to animate
 * @param {string} animationClass - CSS animation class
 */
function addAnimationOnScroll(element, animationClass = 'fade-in-up') {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add(animationClass);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: CONFIG.INTERSECTION_THRESHOLD,
        rootMargin: '0px 0px -50px 0px'
    });
    
    observer.observe(element);
}

// ==========================================
// Navigation Functions
// ==========================================

/**
 * Initialize navigation functionality
 */
function initNavigation() {
    const navbar = document.querySelector(CONFIG.SELECTORS.navbar);
    const mobileMenuBtn = document.querySelector(CONFIG.SELECTORS.mobileMenuBtn);
    const mobileMenu = document.querySelector(CONFIG.SELECTORS.mobileMenu);
    const navLinks = document.querySelectorAll(CONFIG.SELECTORS.navLinks);
    const mobileLinks = document.querySelectorAll(CONFIG.SELECTORS.mobileLinks);
    
    // Handle scroll effect on navbar
    const handleScroll = throttle(() => {
        const scrolled = window.scrollY > CONFIG.SCROLL_THRESHOLD;
        
        if (scrolled !== state.hasScrolled) {
            state.hasScrolled = scrolled;
            navbar?.classList.toggle('scrolled', scrolled);
        }
        
        updateActiveNavLink();
        toggleBackToTopButton();
    }, 16); // ~60 FPS
    
    // Mobile menu toggle
    function toggleMobileMenu() {
        state.isMenuOpen = !state.isMenuOpen;
        mobileMenu?.classList.toggle('active', state.isMenuOpen);
        mobileMenuBtn?.querySelector('i').classList.toggle('fa-bars', !state.isMenuOpen);
        mobileMenuBtn?.querySelector('i').classList.toggle('fa-times', state.isMenuOpen);
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = state.isMenuOpen ? 'hidden' : '';
    }
    
    // Close mobile menu when clicking outside
    function closeMobileMenuOnClickOutside(event) {
        if (state.isMenuOpen && 
            !mobileMenu?.contains(event.target) && 
            !mobileMenuBtn?.contains(event.target)) {
            toggleMobileMenu();
        }
    }
    
    // Handle navigation link clicks
    function handleNavLinkClick(event) {
        event.preventDefault();
        const targetId = event.currentTarget.getAttribute('href');
        
        if (targetId.startsWith('#')) {
            smoothScrollTo(targetId);
            
            // Close mobile menu if open
            if (state.isMenuOpen) {
                toggleMobileMenu();
            }
        }
    }
    
    // Update active navigation link based on scroll position
    function updateActiveNavLink() {
        const sections = ['home', 'about', 'work', 'impact', 'involved', 'resources', 'contact'];
        let current = 'home';
        
        for (const sectionId of sections) {
            const section = document.getElementById(sectionId);
            if (section) {
                const rect = section.getBoundingClientRect();
                if (rect.top <= 200 && rect.bottom > 200) {
                    current = sectionId;
                    break;
                }
            }
        }
        
        if (current !== state.currentSection) {
            state.currentSection = current;
            
            // Update active link
            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                link.classList.toggle('active', href === `#${current}`);
            });
        }
    }
    
    // Event listeners
    window.addEventListener('scroll', handleScroll);
    mobileMenuBtn?.addEventListener('click', toggleMobileMenu);
    document.addEventListener('click', closeMobileMenuOnClickOutside);
    
    // Add click handlers to all nav links
    [...navLinks, ...mobileLinks].forEach(link => {
        link.addEventListener('click', handleNavLinkClick);
    });
    
    // Handle escape key for mobile menu
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && state.isMenuOpen) {
            toggleMobileMenu();
        }
    });
}

// ==========================================
// Back to Top Button
// ==========================================

/**
 * Initialize back to top button
 */
function initBackToTop() {
    const backToTopBtn = document.querySelector(CONFIG.SELECTORS.backToTop);
    
    if (!backToTopBtn) return;
    
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/**
 * Toggle back to top button visibility
 */
function toggleBackToTopButton() {
    const backToTopBtn = document.querySelector(CONFIG.SELECTORS.backToTop);
    const shouldShow = window.scrollY > CONFIG.SCROLL_THRESHOLD * 3;
    
    backToTopBtn?.classList.toggle('visible', shouldShow);
}

// ==========================================
// Stats Counter Animation
// ==========================================

/**
 * Initialize stats counter animation
 */
function initStatsCounter() {
    const counters = document.querySelectorAll(CONFIG.SELECTORS.statsCounters);
    
    if (counters.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !state.countersAnimated) {
                state.countersAnimated = true;
                
                counters.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-count'));
                    if (target) {
                        animateCounter(counter, target, CONFIG.COUNTER_DURATION);
                    }
                });
                
                observer.disconnect();
            }
        });
    }, {
        threshold: 0.5
    });
    
    counters.forEach(counter => observer.observe(counter));
}

// ==========================================
// Form Handling
// ==========================================

/**
 * Initialize contact form
 */
function initContactForm() {
    const form = document.querySelector(CONFIG.SELECTORS.contactForm);
    
    if (!form) return;
    
    // Form validation rules
    const validationRules = {
        name: {
            required: true,
            minLength: 2,
            pattern: /^[a-zA-Z\s]+$/
        },
        email: {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },
        subject: {
            required: true
        },
        message: {
            required: true,
            minLength: 10
        }
    };
    
    // Validate field
    function validateField(field, rules) {
        const value = field.value.trim();
        const errors = [];
        
        if (rules.required && !value) {
            errors.push('This field is required');
        }
        
        if (value && rules.minLength && value.length < rules.minLength) {
            errors.push(`Minimum ${rules.minLength} characters required`);
        }
        
        if (value && rules.pattern && !rules.pattern.test(value)) {
            errors.push('Please enter a valid format');
        }
        
        return errors;
    }
    
    // Show field error
    function showFieldError(field, errors) {
        removeFieldError(field);
        
        if (errors.length > 0) {
            field.classList.add('error');
            
            const errorDiv = document.createElement('div');
            errorDiv.className = 'field-error';
            errorDiv.textContent = errors[0];
            errorDiv.style.cssText = `
                color: #dc2626;
                font-size: 0.875rem;
                margin-top: 0.25rem;
                display: block;
            `;
            
            field.parentNode.appendChild(errorDiv);
            return false;
        }
        
        field.classList.remove('error');
        return true;
    }
    
    // Remove field error
    function removeFieldError(field) {
        field.classList.remove('error');
        const errorDiv = field.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }
    
    // Validate entire form
    function validateForm() {
        let isValid = true;
        
        Object.keys(validationRules).forEach(fieldName => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (field) {
                const errors = validateField(field, validationRules[fieldName]);
                if (!showFieldError(field, errors)) {
                    isValid = false;
                }
            }
        });
        
        return isValid;
    }
    
    // Handle form submission
    async function handleFormSubmit(event) {
        event.preventDefault();
        
        if (!validateForm()) {
            showNotification('Please fix the errors above', 'error');
            return;
        }
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        try {
            // Simulate form submission (replace with actual API call)
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Success
            showNotification('Thank you! Your message has been sent successfully.', 'success');
            form.reset();
            
            // Remove any existing errors
            form.querySelectorAll('input, select, textarea').forEach(field => {
                removeFieldError(field);
            });
            
        } catch (error) {
            console.error('Form submission error:', error);
            showNotification('Sorry, there was an error sending your message. Please try again.', 'error');
        } finally {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    // Real-time validation
    form.addEventListener('input', debounce((event) => {
        const field = event.target;
        const fieldName = field.getAttribute('name');
        
        if (validationRules[fieldName]) {
            const errors = validateField(field, validationRules[fieldName]);
            showFieldError(field, errors);
        }
    }, 300));
    
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
}

// ==========================================
// Notifications
// ==========================================

/**
 * Show notification message
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error, info)
 */
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        min-width: 300px;
        max-width: 500px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        border-left: 4px solid ${type === 'success' ? '#059669' : type === 'error' ? '#dc2626' : '#3b82f6'};
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 20px;
    `;
    
    notification.querySelector('i:first-child').style.cssText = `
        color: ${type === 'success' ? '#059669' : type === 'error' ? '#dc2626' : '#3b82f6'};
        font-size: 1.2rem;
    `;
    
    notification.querySelector('span').style.cssText = `
        flex: 1;
        color: #1e293b;
        font-weight: 500;
    `;
    
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: #64748b;
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;
        transition: color 0.2s ease;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Animate in
    requestAnimationFrame(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    });
    
    // Auto remove after 5 seconds
    const removeTimer = setTimeout(() => {
        removeNotification(notification);
    }, 5000);
    
    // Close button handler
    closeBtn.addEventListener('click', () => {
        clearTimeout(removeTimer);
        removeNotification(notification);
    });
    
    // Remove notification
    function removeNotification(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (element.parentNode) {
                element.parentNode.removeChild(element);
            }
        }, 300);
    }
}

// ==========================================
// Loading Screen
// ==========================================

/**
 * Initialize loading screen
 */
function initLoadingScreen() {
    const loadingScreen = document.querySelector(CONFIG.SELECTORS.loadingScreen);
    
    if (!loadingScreen) return;
    
    // Hide loading screen after page load
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }, 1000);
    });
}

// ==========================================
// Scroll Animations
// ==========================================

/**
 * Initialize scroll animations
 */
function initScrollAnimations() {
    // Elements to animate on scroll
    const animatedElements = [
        { selector: '.mission-text', animation: 'fade-in-left' },
        { selector: '.mission-visual', animation: 'fade-in-right' },
        { selector: '.thematic-card', animation: 'fade-in-up' },
        { selector: '.story-card', animation: 'fade-in-up' },
        { selector: '.metric-item', animation: 'fade-in-up' },
        { selector: '.resource-category', animation: 'fade-in-up' },
        { selector: '.contact-info', animation: 'fade-in-left' },
        { selector: '.contact-form-container', animation: 'fade-in-right' }
    ];
    
    // Initialize animations for each element type
    animatedElements.forEach(({ selector, animation }) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((element, index) => {
            // Add delay for staggered animations
            element.style.animationDelay = `${index * 0.1}s`;
            addAnimationOnScroll(element, animation);
        });
    });
    
    // Special handling for scroll indicator
    const scrollIndicator = document.querySelector(CONFIG.SELECTORS.scrollIndicator);
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            smoothScrollTo('#about');
        });
    }
}

// ==========================================
// Interactive Elements
// ==========================================

/**
 * Initialize interactive elements
 */
function initInteractiveElements() {
    // Thematic cards hover effects
    const thematicCards = document.querySelectorAll('.thematic-card');
    thematicCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
    
    // Story cards click handling
    const storyCards = document.querySelectorAll('.story-card');
    storyCards.forEach(card => {
        card.addEventListener('click', () => {
            // Add click effect
            card.style.transform = 'scale(0.98)';
            setTimeout(() => {
                card.style.transform = '';
            }, 150);
        });
    });
    
    // Button click effects
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Create ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
    
    // Add ripple animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        .btn {
            position: relative;
            overflow: hidden;
        }
    `;
    document.head.appendChild(style);
}

// ==========================================
// Performance Optimizations
// ==========================================

/**
 * Initialize performance optimizations
 */
function initPerformanceOptimizations() {
    // Lazy load images when they come into view
    const images = document.querySelectorAll('img[data-src]');
    
    if (images.length > 0) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.getAttribute('data-src');
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px'
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
    
    // Preload critical resources
    const criticalResources = [
        'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap'
    ];
    
    criticalResources.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'style';
        link.href = resource;
        document.head.appendChild(link);
    });
    
    // Service worker registration (if available)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }
}

// ==========================================
// Accessibility Enhancements
// ==========================================

/**
 * Initialize accessibility enhancements
 */
function initAccessibility() {
    // Add skip to content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Skip to main content';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 6px;
        background: #1e40af;
        color: white;
        padding: 8px;
        text-decoration: none;
        border-radius: 4px;
        font-weight: 600;
        z-index: 10000;
        transition: top 0.3s ease;
    `;
    
    skipLink.addEventListener('focus', () => {
        skipLink.style.top = '6px';
    });
    
    skipLink.addEventListener('blur', () => {
        skipLink.style.top = '-40px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Add main content landmark
    const heroSection = document.querySelector('.hero');
    if (heroSection && !document.getElementById('main-content')) {
        heroSection.id = 'main-content';
        heroSection.setAttribute('role', 'main');
    }
    
    // Keyboard navigation for mobile menu
    const mobileMenuBtn = document.querySelector(CONFIG.SELECTORS.mobileMenuBtn);
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                mobileMenuBtn.click();
            }
        });
    }
    
    // Focus management for modals/dropdowns
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Tab') {
            // Trap focus in mobile menu when open
            if (state.isMenuOpen) {
                const mobileMenu = document.querySelector(CONFIG.SELECTORS.mobileMenu);
                const focusableElements = mobileMenu.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
                const firstFocusable = focusableElements[0];
                const lastFocusable = focusableElements[focusableElements.length - 1];
                
                if (event.shiftKey && document.activeElement === firstFocusable) {
                    event.preventDefault();
                    lastFocusable.focus();
                } else if (!event.shiftKey && document.activeElement === lastFocusable) {
                    event.preventDefault();
                    firstFocusable.focus();
                }
            }
        }
    });
    
    // Announce page changes for screen readers
    function announcePageChange(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.style.cssText = `
            position: absolute;
            left: -10000px;
            width: 1px;
            height: 1px;
            overflow: hidden;
        `;
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }
    
    // Add ARIA labels to interactive elements
    const backToTopBtn = document.querySelector(CONFIG.SELECTORS.backToTop);
    if (backToTopBtn) {
        backToTopBtn.setAttribute('aria-label', 'Back to top');
    }
    
    // Improve form accessibility
    const form = document.querySelector(CONFIG.SELECTORS.contactForm);
    if (form) {
        form.setAttribute('novalidate', ''); // Use custom validation
        
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            const label = form.querySelector(`label[for="${field.id}"]`);
            if (label) {
                label.innerHTML += ' <span aria-label="required">*</span>';
            }
            field.setAttribute('aria-required', 'true');
        });
    }
}

// ==========================================
// Analytics and Tracking
// ==========================================

/**
 * Initialize analytics tracking
 */
function initAnalytics() {
    // Track page interactions
    const trackEvent = (category, action, label = '') => {
        if (typeof gtag !== 'undefined') {
            gtag('event', action, {
                event_category: category,
                event_label: label
            });
        }
        
        // Also log to console for debugging
        console.log(`Analytics: ${category} - ${action} - ${label}`);
    };
    
    // Track button clicks
    document.addEventListener('click', (event) => {
        const button = event.target.closest('.btn');
        if (button) {
            const buttonText = button.textContent.trim();
            trackEvent('Button Click', buttonText);
        }
        
        // Track navigation clicks
        const navLink = event.target.closest('.nav-link, .mobile-link');
        if (navLink) {
            const linkText = navLink.textContent.trim();
            trackEvent('Navigation', 'Click', linkText);
        }
        
        // Track program card clicks
        const programCard = event.target.closest('.thematic-card');
        if (programCard) {
            const programName = programCard.querySelector('.card-title')?.textContent.trim();
            trackEvent('Program Interest', 'Click', programName);
        }
    });
    
    // Track form submissions
    const form = document.querySelector(CONFIG.SELECTORS.contactForm);
    if (form) {
        form.addEventListener('submit', (event) => {
            const subject = form.querySelector('[name="subject"]')?.value;
            trackEvent('Form', 'Submit', `Contact Form - ${subject}`);
        });
    }
    
    // Track scroll depth
    let maxScrollDepth = 0;
    const trackScrollDepth = throttle(() => {
        const scrollDepth = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
        
        if (scrollDepth > maxScrollDepth) {
            maxScrollDepth = scrollDepth;
            
            // Track at 25%, 50%, 75%, and 100%
            if (scrollDepth >= 25 && maxScrollDepth < 25) {
                trackEvent('Scroll Depth', '25%');
            } else if (scrollDepth >= 50 && maxScrollDepth < 50) {
                trackEvent('Scroll Depth', '50%');
            } else if (scrollDepth >= 75 && maxScrollDepth < 75) {
                trackEvent('Scroll Depth', '75%');
            } else if (scrollDepth >= 100 && maxScrollDepth < 100) {
                trackEvent('Scroll Depth', '100%');
            }
        }
    }, 1000);
    
    window.addEventListener('scroll', trackScrollDepth);
    
    // Track time on page
    let startTime = Date.now();
    let timeSpent = 0;
    
    const updateTimeSpent = () => {
        timeSpent = Math.round((Date.now() - startTime) / 1000);
    };
    
    // Track engagement milestones
    const trackTimeSpent = () => {
        updateTimeSpent();
        
        if (timeSpent >= 30 && timeSpent < 60) {
            trackEvent('Engagement', '30 seconds');
        } else if (timeSpent >= 60 && timeSpent < 180) {
            trackEvent('Engagement', '1 minute');
        } else if (timeSpent >= 180 && timeSpent < 300) {
            trackEvent('Engagement', '3 minutes');
        } else if (timeSpent >= 300) {
            trackEvent('Engagement', '5+ minutes');
        }
    };
    
    setInterval(trackTimeSpent, 30000); // Check every 30 seconds
    
    // Track page exit
    window.addEventListener('beforeunload', () => {
        updateTimeSpent();
        trackEvent('Page Exit', 'Time Spent', `${timeSpent} seconds`);
    });
}

// ==========================================
// Error Handling
// ==========================================

/**
 * Initialize error handling
 */
function initErrorHandling() {
    // Global error handler
    window.addEventListener('error', (event) => {
        console.error('JavaScript Error:', {
            message: event.message,
            source: event.filename,
            line: event.lineno,
            column: event.colno,
            error: event.error
        });
        
        // Track errors in analytics (if enabled)
        if (typeof gtag !== 'undefined') {
            gtag('event', 'exception', {
                description: event.message,
                fatal: false
            });
        }
    });
    
    // Promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled Promise Rejection:', event.reason);
        
        // Track in analytics
        if (typeof gtag !== 'undefined') {
            gtag('event', 'exception', {
                description: 'Unhandled Promise Rejection: ' + event.reason,
                fatal: false
            });
        }
    });
    
    // Network error handling
    window.addEventListener('offline', () => {
        showNotification('You are currently offline. Some features may not work properly.', 'info');
    });
    
    window.addEventListener('online', () => {
        showNotification('Connection restored!', 'success');
    });
}

// ==========================================
// Progressive Web App Features
// ==========================================

/**
 * Initialize PWA features
 */
function initPWAFeatures() {
    // Register service worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', async () => {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered:', registration);
                
                // Listen for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    if (newWorker) {
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                showNotification(
                                    'New version available! Refresh to update.',
                                    'info'
                                );
                            }
                        });
                    }
                });
            } catch (error) {
                console.log('Service Worker registration failed:', error);
            }
        });
    }
    
    // Install prompt
    let deferredPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button (you can create this button in your UI)
        const installBtn = document.querySelector('#install-btn');
        if (installBtn) {
            installBtn.style.display = 'block';
            
            installBtn.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    console.log(`User choice: ${outcome}`);
                    deferredPrompt = null;
                    installBtn.style.display = 'none';
                }
            });
        }
    });
    
    // Track installation
    window.addEventListener('appinstalled', () => {
        console.log('PWA installed');
        if (typeof gtag !== 'undefined') {
            gtag('event', 'PWA', { event_category: 'installed' });
        }
    });
}

// ==========================================
// Main Initialization
// ==========================================

/**
 * Initialize all website functionality
 */
function init() {
    // Check if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
        return;
    }
    
    try {
        // Core functionality
        initLoadingScreen();
        initNavigation();
        initBackToTop();
        initStatsCounter();
        initContactForm();
        initScrollAnimations();
        initInteractiveElements();
        
        // Enhanced features
        initAccessibility();
        initPerformanceOptimizations();
        initAnalytics();
        initErrorHandling();
        initPWAFeatures();
        
        console.log('J-RENO Website initialized successfully');
        
    } catch (error) {
        console.error('Initialization error:', error);
        
        // Fallback: at least try to initialize core navigation
        try {
            initNavigation();
        } catch (fallbackError) {
            console.error('Fallback initialization also failed:', fallbackError);
        }
    }
}

// ==========================================
// Export for testing (if in module environment)
// ==========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        init,
        smoothScrollTo,
        showNotification,
        debounce,
        throttle,
        isInViewport,
        CONFIG,
        state
    };
}

// ==========================================
// Auto-initialize
// ==========================================

// Initialize when script loads
init();

// Backup initialization on window load (just in case)
window.addEventListener('load', () => {
    if (!state.hasScrolled && !document.querySelector('.fade-in-up')) {
        console.warn('Backup initialization triggered');
        init();
    }
});

// Debug mode (enable in development)
if (window.location.search.includes('debug=true')) {
    window.JRENO_DEBUG = {
        config: CONFIG,
        state: state,
        showNotification: showNotification,
        smoothScrollTo: smoothScrollTo
    };
    console.log('J-RENO Debug mode enabled. Access via window.JRENO_DEBUG');
}
// cta-section.js
document.addEventListener('DOMContentLoaded', function() {
    // Initialize CTA section animations
    initCTASection();
});

function initCTASection() {
    const ctaSection = document.querySelector('.cta-section');
    if (!ctaSection) return;
    
    // Add intersection observer for animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCTAElements();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    
    observer.observe(ctaSection);
    
    // Add hover effects for buttons
    const buttons = ctaSection.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px)';
            this.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.2)';
        });
        
        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'none';
        });
    });
    
    // Add click handlers for CTA buttons
    const ctaButtons = ctaSection.querySelectorAll('[href^="#"]');
    ctaButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            // Add your click handling logic here
            console.log('CTA button clicked:', targetId);
        });
    });
}

function animateCTAElements() {
    const ctaElements = document.querySelectorAll('.cta-section .option-item, .cta-section .btn');
    
    ctaElements.forEach((element, index) => {
        setTimeout(() => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Initialize image lazy loading if needed
function initImageLazyLoading() {
    const ctaImage = document.querySelector('.cta-image-container img');
    if (ctaImage && ctaImage.getAttribute('data-src')) {
        // Simple lazy loading implementation
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.getAttribute('data-src');
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            });
        });
        
        observer.observe(ctaImage);
    }
}
// cta-section.js
document.addEventListener('DOMContentLoaded', function() {
    // Initialize CTA section animations
    initCTASection();
});

function initCTASection() {
    const ctaSection = document.querySelector('.cta-section');
    if (!ctaSection) return;
    
    // Add intersection observer for animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCTAElements();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    
    observer.observe(ctaSection);
    
    // Add hover effects for buttons
    const buttons = ctaSection.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px)';
            this.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.2)';
        });
        
        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'none';
        });
    });
    
    // Add click handlers for CTA buttons
    const ctaButtons = ctaSection.querySelectorAll('[href^="#"]');
    ctaButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            // Add your click handling logic here
            console.log('CTA button clicked:', targetId);
            
            // Example: Scroll to target section
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

function animateCTAElements() {
    const ctaElements = document.querySelectorAll('.cta-section .option-item, .cta-section .btn');
    
    ctaElements.forEach((element, index) => {
        // Set initial state for animation
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'all 0.5s ease';
        
        setTimeout(() => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 100);
    });
}