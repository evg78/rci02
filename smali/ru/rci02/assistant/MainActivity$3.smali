.class Lru/rci02/assistant/MainActivity$3;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$code:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    .registers 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 278
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$3;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$3;->val$code:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 4

    .prologue
    .line 278
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$3;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$200(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/MainActivity$SelWebView;

    move-result-object v0

    if-eqz v0, :cond_14

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$3;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$200(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/MainActivity$SelWebView;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$3;->val$code:Ljava/lang/String;

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Lru/rci02/assistant/MainActivity$SelWebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_14
    return-void
.end method
