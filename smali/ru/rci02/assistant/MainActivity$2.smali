.class Lru/rci02/assistant/MainActivity$2;
.super Landroid/webkit/WebViewClient;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->onCreate(Landroid/os/Bundle;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;)V
    .registers 2

    .prologue
    .line 172
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$2;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .registers 4

    .prologue
    .line 174
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$2;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->serve(Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    invoke-static {v0, p2}, Lru/rci02/assistant/MainActivity;->access$000(Lru/rci02/assistant/MainActivity;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    return-object v0
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Ljava/lang/String;)Z
    .registers 4

    .prologue
    .line 176
    const/4 v0, 0x1

    return v0
.end method
