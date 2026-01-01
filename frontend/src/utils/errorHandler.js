/**
 * Extract user-friendly error message from API error
 * @param {Error} error - Error object from API call
 * @returns {string} User-friendly error message
 */
export const getErrorMessage = (error) => {
    // Check if error response exists
    if (error.response) {
        // Server responded with error status
        const { data, status } = error.response;

        // Check for specific error message from backend
        if (data?.message) {
            return data.message;
        }

        // Handle common HTTP status codes
        switch (status) {
            case 400:
                return 'Invalid request. Please check your input and try again.';
            case 401:
                return 'You are not authorized. Please log in and try again.';
            case 403:
                return 'You do not have permission to perform this action.';
            case 404:
                return 'The requested resource was not found.';
            case 409:
                return 'This action conflicts with existing data.';
            case 422:
                return 'Validation failed. Please check your input.';
            case 429:
                return 'Too many requests. Please try again later.';
            case 500:
                return 'Server error. Please try again later.';
            case 503:
                return 'Service temporarily unavailable. Please try again later.';
            default:
                return `An error occurred (${status}). Please try again.`;
        }
    } else if (error.request) {
        // Request was made but no response received
        return 'Unable to connect to the server. Please check your internet connection.';
    } else {
        // Something else happened
        return error.message || 'An unexpected error occurred. Please try again.';
    }
};

/**
 * Handle API error and show user-friendly message
 * @param {Error} error - Error object from API call
 * @param {Function} setError - State setter for error message
 * @param {string} defaultMessage - Default message if no specific error found
 */
export const handleApiError = (error, setError, defaultMessage = 'An error occurred') => {
    const message = getErrorMessage(error);
    console.error('API Error:', error);

    if (setError) {
        setError(message);
    }

    return message;
};

/**
 * Validate form data
 * @param {Object} data - Form data to validate
 * @param {Object} rules - Validation rules
 * @returns {Object} Validation result with isValid and errors
 */
export const validateForm = (data, rules) => {
    const errors = {};

    Object.keys(rules).forEach(field => {
        const value = data[field];
        const fieldRules = rules[field];

        // Required validation
        if (fieldRules.required && (!value || value.toString().trim() === '')) {
            errors[field] = fieldRules.message || `${field} is required`;
            return;
        }

        // Skip other validations if field is empty and not required
        if (!value) return;

        // Email validation
        if (fieldRules.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                errors[field] = 'Please enter a valid email address';
                return;
            }
        }

        // Phone validation
        if (fieldRules.phone) {
            const phoneRegex = /^[\d\s\-\+\(\)]+$/;
            if (!phoneRegex.test(value) || value.replace(/\D/g, '').length < 10) {
                errors[field] = 'Please enter a valid phone number';
                return;
            }
        }

        // Min length validation
        if (fieldRules.minLength && value.length < fieldRules.minLength) {
            errors[field] = `Must be at least ${fieldRules.minLength} characters`;
            return;
        }

        // Max length validation
        if (fieldRules.maxLength && value.length > fieldRules.maxLength) {
            errors[field] = `Must be no more than ${fieldRules.maxLength} characters`;
            return;
        }

        // Pattern validation
        if (fieldRules.pattern && !fieldRules.pattern.test(value)) {
            errors[field] = fieldRules.message || 'Invalid format';
            return;
        }

        // Custom validation
        if (fieldRules.custom && !fieldRules.custom(value, data)) {
            errors[field] = fieldRules.message || 'Validation failed';
            return;
        }
    });

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Show success message (can be extended with toast library)
 * @param {string} message - Success message to display
 */
export const showSuccess = (message) => {
    console.log('✅ Success:', message);
    // TODO: Integrate with toast notification library
    alert(message);
};

/**
 * Show error message (can be extended with toast library)
 * @param {string} message - Error message to display
 */
export const showError = (message) => {
    console.error('❌ Error:', message);
    // TODO: Integrate with toast notification library
    alert(message);
};

/**
 * Debounce function for search inputs
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, delay = 300) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
};
