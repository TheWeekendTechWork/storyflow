// Simple i18n wrapper for StoryFlow
// This is intentionally minimal to avoid pulling a dependency. It can be replaced
// with vue-i18n or another i18n solution later.

export type Locale = "en" | "es" | "fr" | "de";

// Example messages. Add more keys and locales as needed.
const messages: Record<Locale, Record<string, string>> = {
  en: {
    "toast.error.default": "Error: {message}",
    "toast.success.saved": "Saved successfully",
    "toast.warning.noContent":
      "Cannot branch from a story with no content. Please wait for the author to save some content first.",
    "toast.error.generic": "An error occurred. Please try again.",
    "toast.warning.invalid_story":
      "Please ensure you have a valid story to save.",
    "toast.warning.min_words": "Story must be at least 1000 words.",
    "toast.warning.publish_min":
      "Story must be at least {min} words to publish. You have {have} words (need {need} more).",
    "toast.warning.exceeds_limit":
      "Story exceeds the 5000 word limit by {over} words. Please reduce the content before publishing.",
    "toast.success.published": "Story published successfully!",
    "toast.error.publish_failed": "Failed to publish story: {message}",
    "toast.error.save_failed": "Failed to save story. Please try again.",
    "toast.warning.draft_no_content":
      "Please write some content before saving.",
    "toast.warning.draft_too_long":
      "Stories with 1000+ words should be published, not saved as drafts.",
    "toast.success.draft_saved": "Draft saved",
    "toast.error.save_draft_failed": "Failed to save draft: {message}",
    "toast.success.promoted":
      "Story promoted successfully! It is now a completed root story.",
    "toast.error.promote_failed": "Failed to promote story: {message}",
    "toast.warning.no_story_to_publish": "No story to publish.",
    "toast.error.create_failed": "Failed to create story. Please try again.",
    "toast.warning.only_edit_own_drafts": "You can only edit your own drafts.",
    "toast.error.check_permissions":
      "Failed to check edit permissions. Please try again.",
    "toast.error.load_branches": "Failed to load branches",
    "confirm.publish_message":
      "Are you sure you want to publish this story? It will be visible to others and you can continue editing it.",
    "confirm.promote_message":
      "Are you sure you want to promote this branch to a root story? This will make it independent and mark it as completed.",
    "confirm.go_back":
      "Are you sure you want to go back? Any unsaved changes will be lost.",
  },
  es: {
    "toast.error.default": "Error: {message}",
    "toast.success.saved": "Guardado correctamente",
    "toast.warning.noContent":
      "No se puede ramificar una historia sin contenido. Espere a que el autor guarde contenido primero.",
    "toast.error.generic": "Ocurrió un error. Por favor, inténtalo de nuevo.",
    "toast.warning.invalid_story":
      "Asegúrese de tener una historia válida para guardar.",
    "toast.warning.min_words": "La historia debe tener al menos 1000 palabras.",
    "toast.warning.publish_min":
      "La historia debe tener al menos {min} palabras para publicar. Tiene {have} palabras (necesita {need} más).",
    "toast.warning.exceeds_limit":
      "La historia excede el límite de 5000 palabras por {over} palabras. Reduzca el contenido antes de publicar.",
    "toast.success.published": "¡Historia publicada con éxito!",
    "toast.error.publish_failed": "Error al publicar la historia: {message}",
    "toast.error.save_failed":
      "Error al guardar la historia. Por favor, inténtalo de nuevo.",
    "toast.warning.draft_no_content":
      "Por favor, escribe algo de contenido antes de guardar.",
    "toast.warning.draft_too_long":
      "Las historias con más de 1000 palabras deben publicarse, no guardarse como borradores.",
    "toast.success.draft_saved": "Borrador guardado",
    "toast.error.save_draft_failed": "Error al guardar el borrador: {message}",
    "toast.success.promoted":
      "¡Historia promovida con éxito! Ahora es una historia raíz completada.",
    "toast.error.promote_failed": "Error al promover la historia: {message}",
    "toast.warning.no_story_to_publish": "No hay historia para publicar.",
    "toast.error.create_failed":
      "Error al crear la historia. Por favor, inténtalo de nuevo.",
    "toast.warning.only_edit_own_drafts":
      "Solo puedes editar tus propios borradores.",
    "toast.error.check_permissions":
      "Error al verificar permisos. Por favor, inténtalo de nuevo.",
    "toast.error.load_branches": "Error al cargar ramificaciones",
    "confirm.publish_message":
      "¿Estás seguro de que quieres publicar esta historia? Será visible para otros y puedes seguir editándola.",
    "confirm.promote_message":
      "¿Está seguro de que desea promover esta rama a una historia raíz? Esto la hará independiente y la marcará como completada.",
    "confirm.go_back":
      "¿Estás seguro de que quieres volver? Se perderán los cambios no guardados.",
  },
  fr: {
    "toast.error.default": "Erreur : {message}",
    "toast.success.saved": "Enregistré avec succès",
    "toast.warning.noContent":
      "Impossible de créer une branche à partir d'une histoire sans contenu. Veuillez attendre que l'auteur enregistre du contenu.",
    "toast.error.generic": "Une erreur est survenue. Veuillez réessayer.",
    "toast.warning.invalid_story":
      "Veuillez vous assurer que vous avez une histoire valide à enregistrer.",
    "toast.warning.min_words": "L'histoire doit contenir au moins 1000 mots.",
    "toast.warning.publish_min":
      "L'histoire doit contenir au moins {min} mots pour être publiée. Vous avez {have} mots (il en faut {need} de plus).",
    "toast.warning.exceeds_limit":
      "L'histoire dépasse la limite de 5000 mots de {over} mots. Veuillez réduire le contenu avant de publier.",
    "toast.success.published": "Histoire publiée avec succès !",
    "toast.error.publish_failed":
      "Échec de la publication de l'histoire : {message}",
    "toast.error.save_failed":
      "Échec de l'enregistrement de l'histoire. Veuillez réessayer.",
    "toast.warning.draft_no_content":
      "Veuillez écrire du contenu avant d'enregistrer.",
    "toast.warning.draft_too_long":
      "Les histoires de plus de 1000 mots doivent être publiées, pas enregistrées en tant que brouillons.",
    "toast.success.draft_saved": "Brouillon enregistré",
    "toast.error.save_draft_failed":
      "Échec de l'enregistrement du brouillon : {message}",
    "toast.success.promoted":
      "Histoire promue avec succès ! Elle est maintenant une histoire racine terminée.",
    "toast.error.promote_failed":
      "Échec de la promotion de l'histoire : {message}",
    "toast.warning.no_story_to_publish": "Aucune histoire à publier.",
    "toast.error.create_failed":
      "Échec de la création de l'histoire. Veuillez réessayer.",
    "toast.warning.only_edit_own_drafts":
      "Vous ne pouvez modifier que vos propres brouillons.",
    "toast.error.check_permissions":
      "Échec de la vérification des autorisations. Veuillez réessayer.",
    "toast.error.load_branches": "Échec du chargement des branches",
    "confirm.publish_message":
      "Êtes-vous sûr de vouloir publier cette histoire ? Elle sera visible par les autres et vous pourrez continuer à l'éditer.",
    "confirm.promote_message":
      "Êtes-vous sûr de vouloir promouvoir cette branche en une histoire racine ? Cela la rendra indépendante et la marquera comme terminée.",
    "confirm.go_back":
      "Êtes-vous sûr de vouloir revenir ? Les modifications non enregistrées seront perdues.",
  },
  de: {
    "toast.error.default": "Fehler: {message}",
    "toast.success.saved": "Erfolgreich gespeichert",
    "toast.warning.noContent":
      "Kann nicht von einer Geschichte ohne Inhalt verzweigen. Bitte warten Sie, bis der Autor Inhalt speichert.",
    "toast.error.generic":
      "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
    "toast.warning.invalid_story":
      "Bitte stellen Sie sicher, dass Sie eine gültige Geschichte zum Speichern haben.",
    "toast.warning.min_words":
      "Die Geschichte muss mindestens 1000 Wörter enthalten.",
    "toast.warning.publish_min":
      "Die Geschichte muss mindestens {min} Wörter zum Veröffentlichen haben. Sie haben {have} Wörter (benötigen {need} mehr).",
    "toast.warning.exceeds_limit":
      "Die Geschichte überschreitet das 5000-Wörter-Limit um {over} Wörter. Bitte reduzieren Sie den Inhalt vor der Veröffentlichung.",
    "toast.success.published": "Geschichte erfolgreich veröffentlicht!",
    "toast.error.publish_failed":
      "Veröffentlichen der Geschichte fehlgeschlagen: {message}",
    "toast.error.save_failed":
      "Speichern der Geschichte fehlgeschlagen. Bitte versuchen Sie es erneut.",
    "toast.warning.draft_no_content":
      "Bitte schreiben Sie etwas Inhalt, bevor Sie speichern.",
    "toast.warning.draft_too_long":
      "Geschichten mit mehr als 1000 Wörtern sollten veröffentlicht werden, nicht als Entwürfe gespeichert.",
    "toast.success.draft_saved": "Entwurf gespeichert",
    "toast.error.save_draft_failed":
      "Speichern des Entwurfs fehlgeschlagen: {message}",
    "toast.success.promoted":
      "Geschichte erfolgreich gefördert! Sie ist jetzt eine abgeschlossene Root-Story.",
    "toast.error.promote_failed": "Fördern der Story fehlgeschlagen: {message}",
    "toast.warning.no_story_to_publish": "Keine Story zum Veröffentlichen.",
    "toast.error.create_failed":
      "Fehler beim Erstellen der Story. Bitte versuchen Sie es erneut.",
    "toast.warning.only_edit_own_drafts":
      "Sie können nur Ihre eigenen Entwürfe bearbeiten.",
    "toast.error.check_permissions":
      "Überprüfen der Berechtigungen fehlgeschlagen. Bitte versuchen Sie es erneut.",
    "toast.error.load_branches": "Laden der Branches fehlgeschlagen",
    "confirm.publish_message":
      "Sind Sie sicher, dass Sie diese Geschichte veröffentlichen möchten? Sie wird für andere sichtbar und Sie können weiterhin bearbeiten.",
    "confirm.promote_message":
      "Sind Sie sicher, dass Sie diesen Zweig zu einer Root-Story befördern möchten? Dadurch wird er unabhängig und als abgeschlossen markiert.",
    "confirm.go_back":
      "Sind Sie sicher, dass Sie zurückgehen möchten? Alle nicht gespeicherten Änderungen gehen verloren.",
  },
};

let currentLocale: Locale = "en";

export function setLocale(locale: Locale) {
  if (messages[locale]) currentLocale = locale;
}

export function t(
  key: string,
  params?: Record<string, string | number>
): string {
  const dict = messages[currentLocale] || messages.en;
  let template = dict[key] || key;

  if (params) {
    for (const [k, v] of Object.entries(params)) {
      template = template.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }

  return template;
}

export default { t, setLocale };
