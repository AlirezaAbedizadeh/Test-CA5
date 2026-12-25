const { fetchTitleDetails } = require('../../src/main/resources/static/js/title-api.js');

describe('fetchTitleDetails', () => {
    const requestHeaders = { headers: { Accept: 'application/json' } };

    test('calls the title endpoint once and returns the parsed response body', async () => {
        const title = { id: 'arrival', title: 'Arrival' };
        const json = jest.fn().mockResolvedValue(title);
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, json });

        await expect(fetchTitleDetails('arrival', fetchMock)).resolves.toEqual(title);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith('/api/titles/arrival', requestHeaders);
        expect(json).toHaveBeenCalledTimes(1);
    });

    test('URL-encodes the title id before making the request', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });

        await fetchTitleDetails('film/part 2?#', fetchMock);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith('/api/titles/film%2Fpart%202%3F%23', requestHeaders);
    });

    test.each([
        [404, 'Title not found.'],
        [500, 'Could not load title details.']
    ])('rejects HTTP %i with the expected message', async (status, message) => {
        const json = jest.fn();
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status, json });

        await expect(fetchTitleDetails('missing-title', fetchMock)).rejects.toThrow(message);
        expect(json).not.toHaveBeenCalled();
    });

    test('propagates a rejected fetch request', async () => {
        const networkError = new TypeError('Network unavailable');
        const fetchMock = jest.fn().mockRejectedValue(networkError);

        await expect(fetchTitleDetails('arrival', fetchMock)).rejects.toBe(networkError);
    });

    test.each(['', undefined, null, 42, {}])('rejects invalid title id %j without fetching', async (id) => {
        const fetchMock = jest.fn();

        await expect(fetchTitleDetails(id, fetchMock)).rejects.toThrow('A title id is required.');
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
