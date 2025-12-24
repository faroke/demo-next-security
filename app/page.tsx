'use client';

import Image from "next/image";
import { useState, useEffect } from "react";
import { DangerousHtml } from "./components/DangerousHtml";

interface Comment {
  id: number;
  content: string;
  renderedContent: string;
  createdAt: string;
}

export default function Home() {
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingComments, setIsLoadingComments] = useState(true);

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      const response = await fetch('/api/comments');
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsLoading(true);
    try {
      // Save comment to database
      const saveResponse = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: comment.trim() }),
      });

      if (saveResponse.ok) {
        // Refresh comments list
        await fetchComments();
        setComment('');

        // Also demonstrate the XSS vulnerability
        const response = await fetch(`/api/comments?comment=${encodeURIComponent(comment)}`);
        const html = await response.text();

        // Open the vulnerable response in a new window
        const newWindow = window.open('', '_blank');
        if (newWindow) {
          newWindow.document.write(html);
          newWindow.document.close();
        }
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Next.js Security Demo
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            This demo shows how to detect XSS vulnerabilities automatically using Nuclei.
            Comments support <strong>Markdown formatting</strong> including HTML tags.
          </p>

          <div className="text-sm text-zinc-500 dark:text-zinc-400 bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-md border border-yellow-200 dark:border-yellow-800">
            <p><strong>💡 Markdown Support:</strong> Use <code>**bold**</code>, <code>*italic*</code>,
            <code>`code`</code>, links, images, and even custom HTML!</p>
            <p className="mt-1"><strong>Example:</strong> <code>**&lt;script&gt;alert('XSS!')&lt;/script&gt;**</code></p>
          </div>

          {/* Comment Form */}
          <form onSubmit={handleSubmit} className="w-full max-w-md">
            <div className="flex flex-col gap-4">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Enter your comment with Markdown... **bold**, *italic*, `code`, or even <script>alert('XSS')</script>"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                rows={3}
              />
              <button
                type="submit"
                disabled={isLoading || !comment.trim()}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Submitting...' : 'Submit Comment'}
              </button>
            </div>
          </form>



          {/* Comments List */}
          <div className="w-full max-w-md mt-8">
            <h2 className="text-xl font-semibold mb-4 text-black dark:text-zinc-50">Recent Comments</h2>
            {isLoadingComments ? (
              <p className="text-zinc-600 dark:text-zinc-400">Loading comments...</p>
            ) : comments.length === 0 ? (
              <p className="text-zinc-600 dark:text-zinc-400">No comments yet.</p>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div key={comment.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-md border">
                    {/* Affichage du contenu rendu en Markdown/HTML avec exécution des scripts XSS */}
                    <DangerousHtml
                      html={comment.renderedContent}
                      className="text-sm text-zinc-800 dark:text-zinc-200 prose prose-sm max-w-none prose-headings:text-zinc-900 prose-headings:dark:text-zinc-100"
                    />
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                      {new Date(comment.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={16}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  );
}
