import { ApiError } from '@/api/client';
import { newsApi } from '@/api/news';
import { useNewsStore } from '@/stores/news';

jest.mock('@/api/news', () => ({
  newsApi: {
    list: jest.fn(),
    byId: jest.fn(),
  },
}));

const mockedList = newsApi.list as jest.MockedFunction<typeof newsApi.list>;

const fakeItem = {
  id: 1,
  title: 't',
  content: 'c',
  image: '',
  userId: 1,
};

describe('newsStore', () => {
  beforeEach(() => {
    mockedList.mockReset();
    useNewsStore.setState({
      items: [],
      status: 'idle',
      error: null,
      lastFetchedAt: null,
    });
  });

  it('fetch populates items and sets success', async () => {
    mockedList.mockResolvedValueOnce([fakeItem]);
    await useNewsStore.getState().fetch();
    const state = useNewsStore.getState();
    expect(state.items).toEqual([fakeItem]);
    expect(state.status).toBe('success');
    expect(state.lastFetchedAt).not.toBe(null);
  });

  it('does not refetch within cache TTL', async () => {
    mockedList.mockResolvedValueOnce([fakeItem]);
    await useNewsStore.getState().fetch();
    await useNewsStore.getState().fetch();
    expect(mockedList).toHaveBeenCalledTimes(1);
  });

  it('refetches when force=true', async () => {
    mockedList.mockResolvedValue([fakeItem]);
    await useNewsStore.getState().fetch();
    await useNewsStore.getState().fetch(true);
    expect(mockedList).toHaveBeenCalledTimes(2);
  });

  it('maps ApiError code to i18n key on failure', async () => {
    mockedList.mockRejectedValueOnce(new ApiError('network', 'no net'));
    await useNewsStore.getState().fetch();
    const state = useNewsStore.getState();
    expect(state.status).toBe('error');
    expect(state.error).toBe('common.errorNetwork');
  });

  it('reset clears items and status', async () => {
    mockedList.mockResolvedValueOnce([fakeItem]);
    await useNewsStore.getState().fetch();
    useNewsStore.getState().reset();
    const state = useNewsStore.getState();
    expect(state.items).toEqual([]);
    expect(state.lastFetchedAt).toBe(null);
  });
});
