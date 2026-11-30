import { Message, MessageContent } from "../../../../components/ui/message";
import { Bubble, BubbleContent } from "../../../../components/ui/bubble";
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
} from "../../../../components/ui/message-scroller";

export default function MessagePanel({ messages, myId }) {
  return (
    <MessageScrollerProvider autoScroll>
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent className="gap-4">
            {messages.map((m) => {
              const mine = m.senderId === myId;
              return (
                <MessageScrollerItem key={m.id} messageId={m.id}>
                  <Message align={mine ? "end" : "start"}>
                    <MessageContent>
                      <Bubble
                        align={mine ? "end" : "start"}
                        variant={mine ? "muted" : "solid"}
                      >
                        <BubbleContent>{m.content}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              );
            })}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}