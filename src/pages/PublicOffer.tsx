import Header from '../components/Header';
import Footer from '../components/Fotter';
import PublicOfferText from '../components/PublicOfferText';

const PublicOffer = () => {
  return (
    <div>
      <Header />

      <div style={{ height: '80px' }}></div>

      <PublicOfferText />

      <Footer />
    </div>
  );
};

export default PublicOffer;