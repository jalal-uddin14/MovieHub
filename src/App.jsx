import { useState, useEffect, use } from "react";
import { useDebounce } from "react-use";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { updateSearchCount, getTrendingMovies } from "./appwrite";

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const TMDB_API_URL = import.meta.env.VITE_TMDB_API_URL;
const TMDB_IMAGE_BASE_URL = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

const API_OPTIONS = {
  method: "GET",
  headers: {
    Accept: "application/json",
    Authorization: `Bearer ${TMDB_API_KEY}`,
  },
};

const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [movies, setMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState();

  useDebounce(() => {
    setDebouncedSearchTerm(searchTerm);
  }, 500, [searchTerm]);
  
  useEffect(() => {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    loadTrendingMovies();
  }, []);

  const fetchMovies = async (query = '') => {
    setLoading(true);
    setErrorMessage("");
    try {
      const url = query.trim() === ''
        ? `${TMDB_API_URL}/discover/movie?sort_by=popularity.desc`
        : `${TMDB_API_URL}/search/movie?query=${encodeURIComponent(query)}&sort_by=popularity.desc`;
      const response = await fetch(url, API_OPTIONS);
      if (!response.ok) {
        setErrorMessage("Failed to fetch movies. Please try again later.");
      }
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        setErrorMessage(data.error || "No movies found.");
        setMovies([]);
        return;
      }
      setMovies(data.results);
      if (query && data.results.length > 0) {
        updateSearchCount(searchTerm, data.results[0]);
      }
    } catch (error) {
      console.error("Error fetching movies:", error);
      setErrorMessage("Failed to fetch movies. Please try again later.");
    }
    finally {
      setLoading(false);
    }
  }

  const loadTrendingMovies = async () => {
    try {
      const trending = await getTrendingMovies();
      setTrendingMovies(trending);
    } catch (error) {
      console.error("Error loading trending movies:", error);
    }
  }

  return (
    <main>
      <div className="pattern"/>
      <div className="wrapper">
        <header>
          <img src="/hero.png" alt="MovieHub Logo" className="logo" />
          <h1>Find your favorite <span className="text-gradient">Movies</span> to enjoy</h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>

        {trendingMovies.length > 0 && (
          <section className="trending">
            <h2 className="mt-5">Trending Movies</h2>
            <ul>
              {trendingMovies.map((movie, index) => (
                <li key={movie.$id} className="trending-movie-item">
                  <p>{index+1}</p>
                  <img
                    src={movie.poster_url}
                    alt="{movie.title}"
                    className="trending-movie-poster"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        
        <section className="all-movies">
          <h2 className="mt-5">Movie Results</h2>
          {loading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ) : (
            movies.length > 0 ? (
              <ul>
                {movies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} imageBaseUrl={TMDB_IMAGE_BASE_URL} />
                ))}
              </ul>
            ) : (
              <p className="text-white">No movies to display. Try searching for something else!</p>
            )
          )}
        </section>
      </div>
    </main>
  );
}

export default App;