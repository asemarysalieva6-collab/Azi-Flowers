let theme = 'light'

try {
  const savedTheme = localStorage.getItem('azi-flowers-theme')
  if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme
} catch (error) {
  console.warn('Theme preference could not be read; using the light theme.', error)
}

document.documentElement.dataset.theme = theme
