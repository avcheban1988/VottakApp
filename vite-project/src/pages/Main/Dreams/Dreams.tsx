import { useState } from 'react';
import CommonText from '../../../components/CommonText/CommonText';
import Input from '../../../components/Input/Input';
import styles from './Dreams.module.css'
import { Form } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import { useNotification } from '../../../components/Notification/NotificationContext';
import { useUser } from '../../../components/Context/APIContext/UserContext';

const Dreams = () => {

    const { showNotification } = useNotification();

    const [dreamsDescription, setdreamsDescription] = useState('')
    
    const [err, setErr] = useState(false)
   
    const { userData } = useUser();

    const handleSubmit = (e: string) => {
        if (dreamsDescription.trim() === '') {
            setErr(true)
            showNotification('Кто-то не описал нам свой сон')
        } else {
            setErr(false)
        }
    }




    return (
        <div className={styles.Dreams}>
            <div className='container'>
                <CommonText>
                    {userData?.name || 'Гость'},
                    расскажи мне, что тебе приснилось
                </CommonText>
                <Form>
                    <Input
                        type='text'
                        value={dreamsDescription}
                        onChange={(e) => setdreamsDescription(e.target.value)}
                        error={err}
                        required
                        placeholder='Мне приснилось...'
                    />
                    <Button
                        onClick={handleSubmit}
                    >Отправить</Button>
                </Form>
            </div>
        </div>
    )
}

export default Dreams;