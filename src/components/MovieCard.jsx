import React from "react";

const MovieCard = ({ movie, imageBaseUrl }) => {
  const { title, release_date, poster_path, overview, vote_average } = movie;
  const posterUrl = poster_path ? `${imageBaseUrl}w500${poster_path}` : '/no-movie.png';
  return (
    <div className="movie-card" key={movie.id}>
        <img
            src={posterUrl}
            alt={title}
        />
        <div className="mt-4">
            <h3>{title}</h3>
            <div className="content">
                <div className="rating">
                    <img src="star.svg" alt="Star Icon" />
                    <span>{vote_average ? vote_average.toFixed(1) : "N/A"}</span>
                </div>
                <span>●</span>
                <p className="lang">{movie.original_language}</p>
                <span>●</span>
                <p className="year">{movie.release_date ? movie.release_date.substring(0, 4) : "N/A"}</p>
            </div>
        </div>
    </div>
  );
};

export default MovieCard;