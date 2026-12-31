import Image from 'next/image';
import { syne } from '../fonts';
import './styles/footer.scss';

export default function Footer() {
    return (
        <footer className={syne.className}>
            <h3>BookStore Project</h3>
            <ul>
                <li>
                    <Image src="/images/LINKEDINLOGO.svg" width={24} height={24} alt="LinkedIn" />
                </li>
                <li>
                    <Image src="/images/GITHUBLOGO.svg" width={24} height={24} alt="GitHub" />
                </li>
                <li>
                    <Image src="/images/FIGMALOGO.svg" width={24} height={24} alt="Figma" />
                </li>
            </ul>
            <p>Modernized Full-Stack Bookstore</p>
        </footer>
    );
}
