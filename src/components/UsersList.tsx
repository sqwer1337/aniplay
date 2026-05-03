import { useState, useEffect } from 'react';
import '../styles/UsersList.css';

interface User {
  login: string;
  avatar: string;
}

const UsersList = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('https://api.anitape.fun/api/users/recent');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className='users-list'>
      <h2 className="text-xl font-bold" style={{ marginBottom: '0px' }}>Новые пользователи</h2>
      <p className='p-text' style={{ marginTop: '0px'}}>Регистрируйся, чтобы появиться здесь (っ╹ᆺ╹)っ</p>
      <div className='users-container'>
        {isLoading ? (
          Array.from({ length: 10 }).map((_, index) => (
            <div key={index} className='user-item'>
              <div className='loading-placeholder user-avatar-placeholder'></div>
              <div className='loading-placeholder user-login-placeholder'></div>
            </div>
          ))
        ) : (
          users.map(user => (
            <div key={user.login} className='user-item'>
              <img src={user.avatar} alt={user.login} className='user-avatar' />
              <span className='user-login'>{user.login}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UsersList;