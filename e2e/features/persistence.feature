#language: es
Característica: Persistencia en localStorage
  Como usuario de CineReviews
  Quiero que mis reseñas se conserven en el navegador
  Para no perderlas al recargar o navegar por la app

  Escenario: Una reseña persiste tras recargar la página
    Dado que estoy en el detalle de la película "5"
    Cuando publico una reseña con puntuación 3 y comentario "Buena pero lenta en el segundo acto."
    Entonces debería haber 1 reseña
    Cuando recargo la página
    Entonces debería haber 1 reseña
    Y la reseña debería contener el texto "Buena pero lenta en el segundo acto."

  Escenario: La reseña se guarda en localStorage bajo la clave esperada
    Dado que estoy en el detalle de la película "5"
    Cuando publico una reseña con puntuación 2 y comentario "No me convenció el final."
    Entonces localStorage debería tener 1 reseña guardada para la película "5" con puntuación 2 y comentario "No me convenció el final."

  Escenario: La reseña persiste al navegar entre el detalle y el listado
    Dado que estoy en el detalle de la película "5"
    Cuando publico una reseña con puntuación 4 y comentario "Buena banda sonora."
    Y hago clic en el enlace "Volver al listado"
    Y hago clic en la película "El Último Vals"
    Entonces debería haber 1 reseña
