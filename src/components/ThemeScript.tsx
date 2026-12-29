export function ThemeScript() {
  const code = `
    (function(){
      try {
        var t = localStorage.getItem('theme');
        if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        document.documentElement.classList.toggle('dark', t === 'dark');
      } catch(e){}
    })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
