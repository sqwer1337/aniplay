import Header from '../components/Header';
import Footer from '../components/Fotter';
import AgreementText from '../components/AgreementText';

const Agreement = () => {
  return (
    <div>
      <Header />

      <div style={{ height: '80px' }}></div>

      <AgreementText />

      <Footer />
    </div>
  );
};

export default Agreement;