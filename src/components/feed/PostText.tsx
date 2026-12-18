import { splitPostText } from "@/lib/feed/post-text";

export default function PostText({ text }: { text: string }) {
  return splitPostText(text).map((part, index) => {
    if (part.type === "hashtag") {
      return (
        <span key={index} className="post-hashtag">
          {part.text}
        </span>
      );
    }
    if (part.type === "link") {
      return (
        <a key={index} className="post-link" href={part.href} target="_blank" rel="noopener noreferrer">
          {part.text}
        </a>
      );
    }
    return <span key={index}>{part.text}</span>;
  });
}
