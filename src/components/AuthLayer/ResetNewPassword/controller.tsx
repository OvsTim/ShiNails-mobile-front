import {useDispatch} from 'react-redux';
import {useAppDispatch} from 'appRedux';
import {useState} from 'react';


const useResetNewPasswordController = () => {

  const dispatch = useAppDispatch();
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [loading, setLoading] = useState(false);



  const onConfirm = () => {

  }
  return {
    newPassword,
    setNewPassword,
    repeatPassword,
    setRepeatPassword,
    loading,
    onConfirm,
  }
}

export default useResetNewPasswordController;
