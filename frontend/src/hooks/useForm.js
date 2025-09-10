import { useState } from 'react';

/**
 * Custom hook for handling form state and validation
 * @param {object} initialState - The initial form state
 * @param {function} validateFn - Optional validation function
 * @returns {object} Form state, handlers, and validation
 */
const useForm = (initialState = {}, validateFn = null) => {
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle different input types
    const inputValue = type === 'checkbox' ? checked : value;
    
    setFormData(prevData => ({
      ...prevData,
      [name]: inputValue
    }));
    
    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prevErrors => {
        const newErrors = { ...prevErrors };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Handle nested object changes (e.g., formData.supplier.name)
  const handleNestedChange = (e, nestedObj) => {
    const { name, value } = e.target;
    
    setFormData(prevData => ({
      ...prevData,
      [nestedObj]: {
        ...prevData[nestedObj],
        [name]: value
      }
    }));
  };

  // Reset form to initial state or new state
  const resetForm = (newState = initialState) => {
    setFormData(newState);
    setErrors({});
  };

  // Validate form if validation function is provided
  const validateForm = () => {
    if (!validateFn) return true;
    
    const validationErrors = validateFn(formData);
    const hasErrors = Object.keys(validationErrors).length > 0;
    
    if (hasErrors) {
      setErrors(validationErrors);
      return false;
    }
    
    return true;
  };

  return {
    formData,
    errors,
    handleChange,
    handleNestedChange,
    setFormData,
    resetForm,
    validateForm,
    setErrors
  };
};

export default useForm;