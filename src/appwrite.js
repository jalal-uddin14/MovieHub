import { Client, Databases, Query, ID } from "appwrite";

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const TABLE_ID = import.meta.env.VITE_APPWRITE_TABLE_ID;
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const API_ENDPOINT = import.meta.env.VITE_APPWRITE_API_ENDPOINT;
const TMDB_IMAGE_BASE_URL = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

export const updateSearchCount = async (searchTerm, movie) => {
    const client = new Client();
    const databases = new Databases(client);
    
    client.setEndpoint(API_ENDPOINT).setProject(PROJECT_ID);

    try {
        const response = await databases.listDocuments(DATABASE_ID, TABLE_ID, [
            Query.equal('searchTerm', searchTerm || 'popular'),
        ]);
        if (response.total > 0) {
            const doc = response.documents[0];
            await databases.updateDocument(DATABASE_ID, TABLE_ID, doc.$id, {
                count: doc.count + 1,
            });
        }
        else {
            console.log('Creating new search term record in Appwrite', movie);
            await databases.createDocument(DATABASE_ID, TABLE_ID, ID.unique(), {
                searchTerm: searchTerm || 'popular',
                count: 1,
                movie_id: movie.id,
                poster_url: `${TMDB_IMAGE_BASE_URL}w500${movie?.poster_path || 'N/A'}`
            });
        }
    } catch (error) {
        console.error('Error updating search count in Appwrite:', error);
    }
}

export const getTrendingMovies = async () => {
    const client = new Client();
    const databases = new Databases(client);
    client.setEndpoint(API_ENDPOINT).setProject(PROJECT_ID);

    try {
        const response = await databases.listDocuments(DATABASE_ID, TABLE_ID, [
            Query.orderDesc('count'),
            Query.limit(5),
        ]);
        return response.documents;
    } catch (error) {
        console.error('Error fetching trending movies from Appwrite:', error);
        return [];
    }
}