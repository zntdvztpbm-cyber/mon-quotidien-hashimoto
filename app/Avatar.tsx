// Photo de profil ronde, ou l'initiale du pseudo quand il n'y a pas de photo.
export default function Avatar({ photo, pseudo, taille = "h-11 w-11 text-lg" }: { photo: string | null; pseudo: string; taille?: string }) {
  if (photo) return <img src={photo} alt="" className={`${taille} shrink-0 rounded-full object-cover`} />;
  const initiale = pseudo.trim().charAt(0).toUpperCase();
  return (
    <span aria-hidden="true" className={`${taille} flex shrink-0 items-center justify-center rounded-full bg-sauge/20 font-semibold text-sauge`}>
      {initiale || (
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </svg>
      )}
    </span>
  );
}
