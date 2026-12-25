export function getAuthError(error) {
  const response = error.response?.data
  const fieldErrors = {}

  for (const item of response?.errors || []) {
    if (item.field && !fieldErrors[item.field]) {
      fieldErrors[item.field] = item.message
    }
  }

  return {
    message: response?.message
      || (error.response
        ? 'Unable to complete your request. Please review your details and try again.'
        : 'Unable to reach SpendWise. Check your connection and try again.'),
    fieldErrors,
  }
}
