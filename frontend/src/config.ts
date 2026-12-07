// Adresse du backend.
// Par défaut : même machine que le front, port 3000.
//   - sur le PC        → http://localhost:3000
//   - depuis un mobile → http://<IP du PC>:3000 (l'IP est déduite de l'URL ouverte)
// Pour forcer une autre adresse, mettre VITE_API_URL dans frontend/.env
export const API_URL: string =
    import.meta.env.VITE_API_URL ||
    `${window.location.protocol}//${window.location.hostname}:3000`;

// URL complète d'une image uploadée (ex. "/uploads/xxx.jpg")
export const imageUrl = (path: string) => `${API_URL}${path}`;
