import { useEffect, useState } from 'react';
import axios from 'axios';

const useAdminCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(false);

        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
            .then(({ data }) => {
                if (!Array.isArray(data)) throw new Error('Invalid categories response');
                if (active) setCategories(data);
            })
            .catch((err) => {
                console.error('Failed to load categories', err);
                if (active) setError(true);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => { active = false; };
    }, [attempt]);

    return {
        categories,
        loading,
        error,
        retry: () => setAttempt((current) => current + 1)
    };
};

export default useAdminCategories;
