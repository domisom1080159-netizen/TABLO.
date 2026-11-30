import FavoritesList from './favorites-list';

export const revalidate = 0;

export default function FavoritesPage() {
  return <section className="favorites-page">
    <header>
      <div className="muted" style={{fontSize:11,letterSpacing:'.18em'}}>YOUR COLLECTION</div>
      <h1 className="serif" style={{fontSize:38,margin:'6px 0'}}>我的收藏</h1>
      <p className="muted" style={{fontSize:13}}>只屬於你的吉他譜清單。登入不同帳號，會看到各自保存的作品。</p>
    </header>
    <FavoritesList />
  </section>;
}
