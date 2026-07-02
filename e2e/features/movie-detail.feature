#language: es
Característica: Detalle de película
  Como usuario de CineReviews
  Quiero ver el detalle de una película
  Para conocer su sinopsis y sus reseñas

  Escenario: Veo la información de una película
    Dado que estoy en el detalle de la película "1"
    Entonces debería ver el título "El Viaje del Horizonte"
    Y la sinopsis debería mencionar "exploradores"

  Escenario: Intento ver una película que no existe
    Dado que estoy en el detalle de la película "no-existe"
    Entonces debería ver el mensaje "Película no encontrada"

  Escenario: Vuelvo al listado desde el detalle
    Dado que estoy en el detalle de la película "1"
    Cuando hago clic en el enlace "Volver al listado"
    Entonces debería ver el listado de películas
