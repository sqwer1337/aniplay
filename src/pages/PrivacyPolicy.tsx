import Header from '../components/Header';
import Footer from '../components/Fotter';
import PrivacyPolicyText from '../components/PrivacyPolicyText';

const PrivacyPolicy = () => {
  return (
    <div>
      <Header />

      <div style={{ height: '80px' }}></div>

      <PrivacyPolicyText />

      <Footer />
    </div>
  );
};

export default PrivacyPolicy;