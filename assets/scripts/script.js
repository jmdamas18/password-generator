// Elements
const lengthRange = document.getElementById('lengthRange')
const lengthValue = document.getElementById('lengthValue')
const form = document.getElementById('generatorForm')
const passwordOutput = document.getElementById('passwordOutput')
const copyBtn = document.getElementById('copyBtn')
const toggleObscureBtn = document.getElementById('toggleObscure')
const strengthText = document.getElementById('strengthText')
const strengthBar = document.getElementById('strengthBar') // Assuming one bar container to inject visual bars or style it directly

const includeUppercase = document.getElementById('includeUppercase')
const includeLowercase = document.getElementById('includeLowercase')
const includeNumbers = document.getElementById('includeNumbers')
const includeSymbols = document.getElementById('includeSymbols')

// Character Sets
const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz'
const NUMBER_CHARS = '0123456789'
const SYMBOL_CHARS = '!@#$%^&*()_+-='

// Update Length Display
lengthRange.addEventListener('input', e => {
  lengthValue.textContent = e.target.value
})

// Generate Password Function
function generatePassword(length, useUpper, useLower, useNumber, useSymbol) {
  let charset = ''
  const selectedTypes = []

  if (useUpper) {
    charset += UPPERCASE_CHARS
    selectedTypes.push(UPPERCASE_CHARS)
  }
  if (useLower) {
    charset += LOWERCASE_CHARS
    selectedTypes.push(LOWERCASE_CHARS)
  }
  if (useNumber) {
    charset += NUMBER_CHARS
    selectedTypes.push(NUMBER_CHARS)
  }
  if (useSymbol) {
    charset += SYMBOL_CHARS
    selectedTypes.push(SYMBOL_CHARS)
  }

  if (charset === '') return ''

  let password = ''

  // Ensure at least one character from each selected type is included
  // This makes it "secure" by guaranteeing complexity if requested
  for (let i = 0; i < selectedTypes.length; i++) {
    const typeChars = selectedTypes[i]
    const randomIndex = Math.floor(Math.random() * typeChars.length)
    password += typeChars[randomIndex]
  }

  // Fill the rest
  for (let i = password.length; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length)
    password += charset[randomIndex]
  }

  // Shuffle the result to mix the guaranteed characters
  return shuffleString(password)
}

function shuffleString(str) {
  const array = str.split('')
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array.join('')
}

// Update Strength Indicator
function updateStrength(password) {
  // Simple heuristic
  let strength = 0
  if (password.length > 8) strength++
  if (password.length > 12) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  if (/[^A-Za-z0-9]/.test(password)) strength++

  // Visualize strength
  strengthBar.innerHTML = '' // Clear previous
  strengthBar.className = 'bar' // Reset custom classes
  strengthBar.style.width = '100%'
  strengthBar.style.height = '100%'
  strengthBar.style.transition = 'background-color 0.3s'

  let color = ''
  let text = ''

  if (strength <= 2) {
    color = 'var(--color-strength-weak)'
    text = 'Weak'
  } else if (strength <= 4) {
    color = 'var(--color-strength-medium)'
    text = 'Medium'
  } else {
    color = 'var(--color-strength-strong)'
    text = 'Strong'
  }

  strengthBar.style.backgroundColor = color
  strengthText.textContent = `Strength: ${text}`
  strengthText.style.color = color
}

// Toast Function
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer')
  const toast = document.createElement('div')
  toast.className = `toast ${type}`

  // Icon based on type
  const icon = type === 'success' ? '✅' : '⚠️'

  toast.innerHTML = `
        <span>${icon}</span>
        <span>${message}</span>
    `

  container.appendChild(toast)

  // Remove after 3 seconds
  setTimeout(() => {
    toast.classList.add('closing')
    toast.addEventListener('animationend', () => {
      toast.remove()
    })
  }, 3000)
}

// Handle Form Submit (Generate)
form.addEventListener('submit', e => {
  e.preventDefault()
  const length = parseInt(lengthRange.value)
  const useUpper = includeUppercase.checked
  const useLower = includeLowercase.checked
  const useNumber = includeNumbers.checked
  const useSymbol = includeSymbols.checked

  if (!useUpper && !useLower && !useNumber && !useSymbol) {
    showToast('Please select at least one character type.', 'error')
    passwordOutput.value = ''
    strengthText.textContent = 'Strength:'
    strengthBar.style.backgroundColor = 'transparent'
    return
  }

  const password = generatePassword(length, useUpper, useLower, useNumber, useSymbol)
  passwordOutput.value = password
  updateStrength(password)

  // Optional: Toast for generation (only if manually clicked, tricky to distinguish from load)
  // But if we want it on button click, this is the place.
  // We can check if it's user interaction vs load.
  // For now, let's just leave it silent on generation to avoid spam,
  // or maybe add it only if e.isTrusted (true for user clicks, false for script dispatch)
  if (e.isTrusted) {
    showToast('Password generated successfully!', 'success')
  }
})

// Copy to Clipboard
copyBtn.addEventListener('click', async () => {
  if (!passwordOutput.value) return

  try {
    await navigator.clipboard.writeText(passwordOutput.value)
    showToast('Password copied to clipboard!', 'success')
  } catch (err) {
    console.error('Failed to copy', err)
    showToast('Failed to copy password.', 'error')
  }
})

// Toggle Show/Hide
toggleObscureBtn.addEventListener('click', () => {
  if (passwordOutput.type === 'password') {
    passwordOutput.type = 'text'
  } else {
    passwordOutput.type = 'password'
  }
})

// Initial Generate on Load
window.addEventListener('DOMContentLoaded', () => {
  // Update symbol display
  document.getElementById('symbolCharsDisplay').textContent = `(${SYMBOL_CHARS})`

  // Manually trigger a generation
  form.dispatchEvent(new Event('submit'))
})
