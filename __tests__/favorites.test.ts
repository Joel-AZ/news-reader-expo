import { useFavoritesStore } from '@/stores/favorites';

describe('favoritesStore', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ ids: [] });
  });

  it('starts empty', () => {
    expect(useFavoritesStore.getState().ids).toEqual([]);
  });

  it('toggles an id on and off', () => {
    const { toggle } = useFavoritesStore.getState();

    toggle(1);
    expect(useFavoritesStore.getState().ids).toEqual([1]);

    toggle(2);
    expect(useFavoritesStore.getState().ids).toEqual([1, 2]);

    toggle(1);
    expect(useFavoritesStore.getState().ids).toEqual([2]);
  });

  it('clear() removes all ids', () => {
    const { toggle, clear } = useFavoritesStore.getState();
    toggle(1);
    toggle(2);
    clear();
    expect(useFavoritesStore.getState().ids).toEqual([]);
  });
});
