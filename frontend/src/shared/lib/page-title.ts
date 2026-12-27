const appName = 'Pokémon Deluxe';

export function setPageTitle(title?: string) {
  document.title = title ? `${title} - ${appName}` : appName;
}
