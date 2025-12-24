import { marked } from 'marked';

// Configuration dangereuse mais réaliste pour la démo de sécurité
// Dans une vraie application, ceci serait SANS sanitizer (DOMPurify, etc.)
// ce qui créerait une vulnérabilité XSS réaliste
marked.setOptions({
  breaks: true,        // Convertir \n en <br>
  gfm: true,          // GitHub Flavored Markdown
  // DANGER: Permettre HTML brut (vulnérabilité réaliste)
  // Cette option permet <script>, <img>, <a> malicieux, etc.
});

// Fonction de rendu Markdown vers HTML
export function renderMarkdown(content: string): string {
  try {
    return marked.parse(content) as string;
  } catch (error) {
    console.error('Markdown parsing error:', error);
    return content; // Fallback au texte brut
  }
}

// Fonction pour nettoyer le HTML (commentée pour la démo)
// export function sanitizeHtml(html: string): string {
//   return DOMPurify.sanitize(html);
// }