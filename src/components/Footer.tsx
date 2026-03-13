export default function Footer() {
  return (
    <footer className="bg-gray-50 px-6 py-6 text-center border-t border-gray-200">
      <img src="/logo.png" alt="Purgruen" className="h-6 w-auto mx-auto mb-2" />
      <p className="text-xs text-gray-400 leading-relaxed">
        Bei Fragen zu deiner Bestellung:<br />
        <a href="mailto:info@purgruen.de" className="text-green-700 hover:underline">info@purgruen.de</a>
        <br /><br />
        <a href="https://purgruen.de/pages/impressum" className="text-green-700 hover:underline">Impressum</a>
        {' · '}
        <a href="https://purgruen.de/pages/datenschutz" className="text-green-700 hover:underline">Datenschutz</a>
      </p>
    </footer>
  );
}
