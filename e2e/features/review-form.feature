#language: es
Característica: Formulario de reseña
  Como usuario de CineReviews
  Quiero publicar una reseña con puntuación y comentario
  Para compartir mi opinión sobre una película

  Antecedentes:
    Dado que estoy en el detalle de la película "3"

  Escenario: Envío el formulario sin seleccionar puntuación
    Cuando escribo el comentario "Buena película"
    Y publico la reseña
    Entonces debería ver el error "Selecciona una puntuación en estrellas."

  Escenario: Envío el formulario sin comentario
    Cuando selecciono una puntuación de 4 estrellas
    Y publico la reseña
    Entonces debería ver el error "Escribe un comentario antes de publicar."

  Escenario: Publico una reseña válida
    Entonces no debería haber reseñas todavía
    Cuando selecciono una puntuación de 5 estrellas
    Y escribo el comentario "Excelente comedia, muy recomendada."
    Y publico la reseña
    Entonces debería haber 1 reseña
    Y la reseña debería contener el texto "Excelente comedia, muy recomendada."
    Y el formulario debería quedar vacío

  Escenario: Selecciono la puntuación con teclado
    Cuando selecciono la estrella 3 con la tecla "Enter"
    Y escribo el comentario "Puntuación seleccionada con teclado."
    Y publico la reseña
    Entonces debería haber 1 reseña
