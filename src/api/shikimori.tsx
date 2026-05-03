import { gql } from '@apollo/client';
import client from './apolloClient'; // твой файл с Apollo

export const GET_ANIMES_BY_IDS = gql`
  query GetAnimes($ids: String!) {
    animes(ids: $ids) {
      id
      russian
      score
      episodes
      poster {
        originalUrl
      }
      genres {
        russian
      }
    }
  }
`;

export const fetchAnimesByIds = async (ids: number[]) => {
  if (!ids.length) return [];

  const idsString = ids.join(',');

    const { data } = await client.query({
    query: GET_ANIMES_BY_IDS,
    variables: { ids: idsString },
    }) as any;

    return data.animes;
};