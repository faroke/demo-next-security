'use client';

import { useEffect, useRef, useState } from 'react';

interface DangerousHtmlProps {
  html: string;
  className?: string;
}

export function DangerousHtml({ html, className }: DangerousHtmlProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [xssExecuted, setXssExecuted] = useState(false);

  // Global function for XSS scripts to call (for demo purposes)
  useEffect(() => {
    (window as any).xssDemoExecuted = () => {
      setXssExecuted(true);
      console.log('🚨 XSS Script Executed! This is a security vulnerability demonstration.');
    };
  }, []);

  useEffect(() => {
    if (ref.current && html) {
      // Clear existing content
      ref.current.innerHTML = '';

      // Create a temporary div to parse the HTML
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;

      // Move all children to the actual container
      while (tempDiv.firstChild) {
        ref.current.appendChild(tempDiv.firstChild);
      }

      // Execute scripts found in the HTML (DANGEROUS - for demo only!)
      const scripts = ref.current.querySelectorAll('script');
      scripts.forEach(script => {
        try {
          const newScript = document.createElement('script');
          if (script.src) {
            newScript.src = script.src;
          } else {
            // Execute inline scripts immediately
            const scriptContent = script.textContent || script.innerText || '';
            if (scriptContent.trim()) {
              try {
                // Use eval for inline scripts (EXTREMELY DANGEROUS - demo only!)
                eval(scriptContent);
              } catch (e) {
                console.error('Script execution failed:', e);
              }
            }
          }
          // Remove the script tag from DOM after execution
          if (script.parentNode) {
            script.parentNode.removeChild(script);
          }
        } catch (error) {
          console.error('Script execution error:', error);
        }
      });
    }
  }, [html]);

  return (
    <div>
      <div ref={ref} className={className} />
      {xssExecuted && (
        <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded-md text-red-800 text-sm">
          🚨 <strong>XSS Executed!</strong> A malicious script has been run on this page.
        </div>
      )}
    </div>
  );
}