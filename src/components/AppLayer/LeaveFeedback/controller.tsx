import {RootStackParamList} from 'navigation/paramList.ts';
import {useState} from 'react';


const useLeaveFeedbackController = ( params: RootStackParamList['LeaveFeedback'],) => {

  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [photos, setPhotos] = useState<[]>([]);
  const [recommend,setRecommend] = useState<boolean|null>(null)
  const [loading, setLoading] = useState<boolean>(false);


  const onSubmit = () => {

  }

  return {
    recommend,
    setRecommend,
    rating,
    setRating,
    photos,
    comment,
    setComment,
    onSubmit,
  }
}

export default useLeaveFeedbackController;
