// Traductions françaises pour Milkdown Crepe

export const translations = {
  fr: {
    // Toolbar
    toolbar: {
      bold: 'Gras',
      italic: 'Italique',
      strikethrough: 'Barré',
      code: 'Code',
      link: 'Lien',
      latex: 'LaTeX',
      heading: 'Style de titre',
      paragraph: 'Paragraphe',
      heading1: 'Titre 1',
      heading2: 'Titre 2',
      heading3: 'Titre 3',
      heading4: 'Titre 4',
      heading5: 'Titre 5',
      heading6: 'Titre 6',
    },
    
    // Block Edit Menu
    blockEdit: {
      textGroup: 'Texte',
      text: 'Texte normal',
      h1: 'Titre 1',
      h2: 'Titre 2',
      h3: 'Titre 3',
      h4: 'Titre 4',
      h5: 'Titre 5',
      h6: 'Titre 6',
      quote: 'Citation',
      divider: 'Séparateur',

      listGroup: 'Listes',
      bulletList: 'Liste à puces',
      orderedList: 'Liste numérotée',
      taskList: 'Liste de tâches',

      advancedGroup: 'Avancé',
      image: 'Image',
      codeBlock: 'Bloc de code',
      table: 'Tableau',
      math: 'Mathématiques',

      filesGroup: 'Fichiers',
      file: 'Fichier',
      video: 'Vidéo',
    },
    
    // Placeholder
    placeholder: {
      text: 'Commencez à écrire...',
      blockPlaceholder: 'Tapez / pour les commandes',
    },
    
    // Image Block
    imageBlock: {
      inlineUploadPlaceholder: 'Collez l\'URL de l\'image...',
      blockUploadPlaceholder: 'Cliquez pour télécharger une image',
      blockCaptionPlaceholder: 'Ajouter une légende...',
      uploadButton: 'Télécharger une image',
    },
    
    // Link Tooltip
    linkTooltip: {
      inputPlaceholder: 'Entrez l\'URL...',
      editButton: 'Modifier',
      removeButton: 'Supprimer',
      confirmButton: 'Confirmer',
      copyLink: 'Copier le lien',
    },
    
    // Code Mirror
    codeMirror: {
      searchPlaceholder: 'Rechercher un langage...',
      noResultText: 'Aucun langage correspondant trouvé',
      expandButton: 'Développer',
      collapseButton: 'Réduire',
      copyButton: 'Copier',
      previewLabel: 'Aperçu',
    },
    
    // Table
    table: {
      addColumnBefore: 'Ajouter colonne avant',
      addColumnAfter: 'Ajouter colonne après',
      deleteColumn: 'Supprimer la colonne',
      addRowBefore: 'Ajouter ligne avant',
      addRowAfter: 'Ajouter ligne après',
      deleteRow: 'Supprimer la ligne',
      deleteTable: 'Supprimer le tableau',
      alignLeft: 'Aligner à gauche',
      alignCenter: 'Centrer',
      alignRight: 'Aligner à droite',
    },
    
    // Common
    common: {
      confirm: 'Confirmer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      save: 'Enregistrer',
      close: 'Fermer',
    },

    // GitHub Alerts
    githubAlerts: {
      note: 'Note',
      tip: 'Astuce',
      important: 'Important',
      warning: 'Attention',
      caution: 'Danger',
    },

    // AI Assistant
    aiAssistant: {
      buttonLabel: 'IA',
      dialogLabel: 'Assistant IA',
      placeholder: 'Dites à l\'IA quoi modifier…',
      refinePlaceholder: 'Demander une modification…',
      send: 'Envoyer',
      more: 'Plus…',
      writing: 'L\'IA écrit…',
      replace: 'Remplacer',
      insertAfter: 'Insérer dessous',
      insertBefore: 'Insérer au-dessus',
      retry: 'Réessayer',
      discard: 'Annuler',
      stop: 'Arrêter',
      emptyAnswer: 'L\'IA n\'a rien proposé, reformulez la demande.',
      remaining: 'Encore {n} demandes à l\'IA aujourd\'hui',
      limitReached: 'Vous avez atteint le nombre de demandes à l\'IA pour aujourd\'hui.',
      error: 'L\'IA n\'a pas pu répondre, réessayez.',
      connectionError: 'La connexion à l\'IA a été perdue, réessayez.',
    },

    // Video Player
    videoPlayer: {
      resize: 'Glisser ou utiliser les flèches gauche et droite pour redimensionner, double-cliquer pour revenir à la taille d’origine',
    },

    // File Upload
    fileUpload: {
      uploading: 'Téléchargement en cours',
      selectFile: 'Sélectionner un fichier',
      progress: 'Envoi de « {name} »… {percent} %',
      failedWithReason: 'Échec de l’envoi de « {name} » : {reason}',
      reasons: {
        tooLarge: 'fichier trop volumineux ({size} Mo, maximum {max} Mo)',
        refused: 'envoi refusé par le serveur, réessayez dans quelques secondes',
        network: 'connexion interrompue',
        videoCodec: 'format HEVC (H.265), que beaucoup de navigateurs affichent sans image. Convertissez la vidéo en MP4 H.264. Sur iPhone : Réglages > Appareil photo > Formats > Le plus compatible',
        unknown: 'erreur inattendue du serveur',
      },
    },

    // Find & Replace
    findReplace: {
      buttonLabel: 'Rechercher',
      searchPlaceholder: 'Rechercher...',
      replacePlaceholder: 'Remplacer par...',
      caseSensitive: 'Respecter la casse',
      previous: 'Précédent',
      next: 'Suivant',
      replace: 'Remplacer',
      replaceAll: 'Tout',
    },

    // Paste Sanitizer
    pasteSanitizer: {
      localImagesRemoved: 'Une image n\'a pas pu être collée : votre navigateur bloque l\'accès aux fichiers temporaires de Word pour des raisons de sécurité. Pour insérer cette image, enregistrez-la d\'abord sur votre ordinateur puis utilisez le bouton "Image" de l\'éditeur.',
      localImagesRemovedPlural: 'images n\'ont pas pu être collées : votre navigateur bloque l\'accès aux fichiers temporaires de Word pour des raisons de sécurité. Pour insérer ces images, enregistrez-les d\'abord sur votre ordinateur puis utilisez le bouton "Image" de l\'éditeur.',
    },
  },
  
  en: {
    // English translations (default)
    toolbar: {
      bold: 'Bold',
      italic: 'Italic',
      strikethrough: 'Strikethrough',
      code: 'Code',
      link: 'Link',
      latex: 'LaTeX',
      heading: 'Heading Style',
      paragraph: 'Paragraph',
      heading1: 'Heading 1',
      heading2: 'Heading 2',
      heading3: 'Heading 3',
      heading4: 'Heading 4',
      heading5: 'Heading 5',
      heading6: 'Heading 6',
    },
    
    blockEdit: {
      textGroup: 'Text',
      text: 'Normal Text',
      h1: 'Heading 1',
      h2: 'Heading 2',
      h3: 'Heading 3',
      h4: 'Heading 4',
      h5: 'Heading 5',
      h6: 'Heading 6',
      quote: 'Quote',
      divider: 'Divider',

      listGroup: 'Lists',
      bulletList: 'Bullet List',
      orderedList: 'Ordered List',
      taskList: 'Task List',

      advancedGroup: 'Advanced',
      image: 'Image',
      codeBlock: 'Code Block',
      table: 'Table',
      math: 'Math',

      filesGroup: 'Files',
      file: 'File',
      video: 'Video',
    },
    
    placeholder: {
      text: 'Start writing...',
      blockPlaceholder: 'Type / for commands',
    },
    
    imageBlock: {
      inlineUploadPlaceholder: 'Paste image URL...',
      blockUploadPlaceholder: 'Click to upload or drag and drop image',
      blockCaptionPlaceholder: 'Add image caption...',
      uploadButton: 'Upload Image',
    },
    
    linkTooltip: {
      inputPlaceholder: 'Enter URL...',
      editButton: 'Edit',
      removeButton: 'Remove',
      confirmButton: 'Confirm',
      copyLink: 'Copy link',
    },
    
    codeMirror: {
      searchPlaceholder: 'Search language...',
      noResultText: 'No matching language found',
      expandButton: 'Expand',
      collapseButton: 'Collapse',
      copyButton: 'Copy',
      previewLabel: 'Preview',
    },
    
    table: {
      addColumnBefore: 'Add column before',
      addColumnAfter: 'Add column after',
      deleteColumn: 'Delete column',
      addRowBefore: 'Add row before',
      addRowAfter: 'Add row after',
      deleteRow: 'Delete row',
      deleteTable: 'Delete table',
      alignLeft: 'Align left',
      alignCenter: 'Align center',
      alignRight: 'Align right',
    },
    
    common: {
      confirm: 'Confirm',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      save: 'Save',
      close: 'Close',
    },

    // GitHub Alerts
    githubAlerts: {
      note: 'Note',
      tip: 'Tip',
      important: 'Important',
      warning: 'Warning',
      caution: 'Caution',
    },

    // AI Assistant
    aiAssistant: {
      buttonLabel: 'AI',
      dialogLabel: 'AI assistant',
      placeholder: 'Tell the AI what to change…',
      refinePlaceholder: 'Ask for a change…',
      send: 'Send',
      more: 'More…',
      writing: 'The AI is writing…',
      replace: 'Replace',
      insertAfter: 'Insert below',
      insertBefore: 'Insert above',
      retry: 'Try again',
      discard: 'Discard',
      stop: 'Stop',
      emptyAnswer: 'The AI proposed nothing, rephrase the request.',
      remaining: '{n} AI requests left today',
      limitReached: 'You have reached the number of AI requests for today.',
      error: 'The AI could not answer, try again.',
      connectionError: 'The connection to the AI was lost, try again.',
    },

    // Video Player
    videoPlayer: {
      resize: 'Drag or use the left and right arrows to resize, double-click to restore the original size',
    },

    // File Upload
    fileUpload: {
      uploading: 'Uploading',
      selectFile: 'Select file',
      progress: 'Uploading "{name}"… {percent} %',
      failedWithReason: 'Upload of "{name}" failed: {reason}',
      reasons: {
        tooLarge: 'file too large ({size} MB, maximum {max} MB)',
        refused: 'upload refused by the server, try again in a few seconds',
        network: 'connection lost',
        videoCodec: 'HEVC (H.265) format, which many browsers play without a picture. Convert the video to MP4 H.264. On iPhone: Settings > Camera > Formats > Most Compatible',
        unknown: 'unexpected server error',
      },
    },

    // Find & Replace
    findReplace: {
      buttonLabel: 'Find',
      searchPlaceholder: 'Find...',
      replacePlaceholder: 'Replace with...',
      caseSensitive: 'Match case',
      previous: 'Previous',
      next: 'Next',
      replace: 'Replace',
      replaceAll: 'All',
    },

    // Paste Sanitizer
    pasteSanitizer: {
      localImagesRemoved: 'An image could not be pasted: your browser blocks access to Word temporary files for security reasons. To insert this image, first save it to your computer then use the "Image" button in the editor.',
      localImagesRemovedPlural: 'images could not be pasted: your browser blocks access to Word temporary files for security reasons. To insert these images, first save them to your computer then use the "Image" button in the editor.',
    },
  },
};

export function getTranslation(lang = 'en') {
  return translations[lang] || translations.en;
}