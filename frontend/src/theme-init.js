try {
  localStorage.removeItem('azi-flowers-theme')
} catch (error) {
  console.warn('Theme preference could not be reset; using the light theme.', error)
}

document.documentElement.dataset.theme = 'light'
