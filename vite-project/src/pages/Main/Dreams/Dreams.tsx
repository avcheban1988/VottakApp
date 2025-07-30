import { useState } from 'react';
import CommonText from '../../../components/CommonText/CommonText';
import Input from '../../../components/Input/Input';
import styles from './Dreams.module.css'
import { Form } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import { useNotification } from '../../../components/Notification/NotificationContext';
import { useUser } from '../../../components/Context/APIContext/UserContext';
import TextArea from "../../../components/TextArea/TestArea.tsx";

const Dreams = () => {

    const { showNotification } = useNotification();

    const [dreamsDescription, setdreamsDescription] = useState('')

    const [err, setErr] = useState(false)

    const { userData } = useUser();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (dreamsDescription.trim() === '') {
            setErr(true);
            showNotification('Кто-то не описал нам свой сон');
        } else {
            setErr(false);
            console.log('Введённый текст:', dreamsDescription);

            // Очищаем поле ввода после отправки
            setdreamsDescription('');
        }
    };




    return (
        <div className={styles.Dreams}>
            <div className='container'>
                <div className={styles.dreamsContent}>
                    <CommonText>
                        {userData?.name || 'Гость'},
                        расскажи мне, что тебе приснилось
                    </CommonText>
                    <div className={styles.formWrapper}>
                        <Form>
                            <TextArea
                                value={dreamsDescription}
                                onChange={(e) => setdreamsDescription(e.target.value)}
                                placeholder="Мне приснилось..."
                                error={err}
                                helperText={err ? 'Расскажи, что тебе приснилось' : undefined}
                            />
                            <Button onClick={handleSubmit}>ОТПРАВИТЬ</Button>
                        </Form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dreams;