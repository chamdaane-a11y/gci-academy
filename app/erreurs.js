'use strict'
// L'erreur de Python, dite en français. Toujours du texte simple, jamais du HTML.
function enFrancais({ type, message: m }, { colonnes, fichier }) {
  let r
  const lu = (re) => (r = m.match(re))
  if (type === 'IndentationError' || type === 'TabError') return /expected an indented/.test(m) ? 'La ligne d\'après doit commencer par quatre espaces.' : 'Il y a des espaces en trop, ou pas assez, au début de cette ligne.'
  if (type === 'SyntaxError') {
    if (lu(/'(.)' was never closed/)) return `« ${r[1]} » est ouvert, mais jamais fermé.`
    if (lu(/unmatched '(.)'/)) return `« ${r[1]} » est en trop.`
    if (/unterminated/.test(m)) return 'Il manque un guillemet à la fin du texte.'
    if (/expected ':'/.test(m)) return 'Il manque « : » à la fin de la ligne.'
    if (lu(/invalid character '(.)'/)) return `Python ne connaît pas le signe « ${r[1]} ». Pour un texte, utilise des guillemets droits.`
    if (/comma/.test(m)) return 'Il manque peut-être une virgule.'
    if (/'=='|cannot assign/.test(m)) return 'Un seul « = » range une valeur. Pour comparer, écris « == ».'
    return 'Python ne comprend pas cette ligne. Cherche un signe oublié : un point, une virgule, une parenthèse.'
  }
  if (type === 'NameError' && lu(/name '(.+?)'/)) return `« ${r[1]} » n'existe pas. Vérifie l'orthographe, ou ajoute des guillemets si c'est un texte.`
  if (type === 'KeyError') return `Il n'y a pas de colonne « ${m.replace(/^['"]|['"]$/g, '')} ».${colonnes?.length ? ` Ce tableau contient : ${colonnes.join(', ')}.` : ''}`
  if (type === 'AttributeError' && lu(/'(\w+)' object has no attribute '(.+?)'/)) return `« ${r[2]} » n'existe pas pour ${{ DataFrame: 'un tableau', Series: 'une colonne', str: 'un texte' }[r[1]] ?? 'cet objet'}. Vérifie l'orthographe.`
  if (type === 'FileNotFoundError') return `Ce fichier n'existe pas ici. Le fichier s'appelle « ${fichier} ».`
  if (/ModuleNotFoundError|ImportError/.test(type)) return 'Ce module n\'est pas disponible ici. pandas suffit pour ces questions.'
  if (lu(/invalid literal for int\(\).*?: '(.*)'/) || lu(/could not convert string to float: '(.*)'/) || lu(/Unable to parse string "(.*?)"/)) return `« ${r[1]} » ne peut pas devenir un nombre : il contient autre chose que des chiffres.`
  if (lu(/time data "(.*?)"/)) return `« ${r[1]} » ne se lit pas comme les dates d'avant. Le jour vient-il en premier ? Alors ajoute dayfirst=True.`
  if (type === 'IntCastingNaNError') return 'Une case vide ne peut pas devenir un nombre entier. Occupe-toi d\'abord des vides.'
  if (type === 'ZeroDivisionError') return 'Tu divises par zéro.'
  if (type === 'IndexError') return 'Cette position n\'existe pas : il y a moins d\'éléments que cela.'
  if (/^Could not convert string/.test(m)) return 'Cette colonne contient du texte : Python ne peut pas faire ce calcul dessus.'
  if (/to numeric|concatenate|unsupported operand|not supported between/.test(m)) return 'Ce calcul mélange du texte et des nombres. Vérifie le type de la colonne.'
  if (lu(/unexpected keyword argument '(.+?)'/)) return `« ${r[1]} » n'est pas une option de cette fonction.`
  if (/missing .* required/.test(m)) return 'Il manque une valeur entre les parenthèses.'
  if (/positional argument/.test(m)) return 'Il y a trop de valeurs entre les parenthèses.'
  if (/not callable/.test(m)) return 'Ce n\'est pas une fonction : retire les parenthèses juste après.'
  if (/not subscriptable/.test(m)) return 'On ne peut pas utiliser les crochets [ ] à cet endroit.'
  return 'Python s\'est arrêté à cette ligne. Son message d\'origine peut t\'aider.'
}
