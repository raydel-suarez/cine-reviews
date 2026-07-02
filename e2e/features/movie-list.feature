#language: es
Característica: Listado de películas
  Como usuario de CineReviews
  Quiero ver un listado de películas
  Para elegir una y leer o dejar una reseña

  Antecedentes:
    Dado que estoy en el listado de películas

  Escenario: Se muestran al menos 10 películas
    Entonces debería ver al menos 10 películas

  Escenario: Cada tarjeta muestra su información básica
    Entonces la primera tarjeta debería mostrar título, año/género y puntuación

  Escenario: Selecciono una película desde el listado
    Cuando hago clic en la película "Código Estelar"
    Entonces debería ver el detalle de "Código Estelar"
