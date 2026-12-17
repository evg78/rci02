.class Lru/rci02/assistant/MainActivity$14;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->bkOpenPicked(Ljava/lang/String;Landroid/net/Uri;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$reqId:Ljava/lang/String;

.field final synthetic val$uri:Landroid/net/Uri;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 831
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$14;->val$uri:Landroid/net/Uri;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$14;->val$reqId:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 7

    .prologue
    .line 834
    :try_start_0
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    monitor-enter v1
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_3} :catch_31

    :try_start_3
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkCloseIn()V
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2500(Lru/rci02/assistant/MainActivity;)V

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v2, Ljava/io/File;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkDir()Ljava/io/File;
    invoke-static {v3}, Lru/rci02/assistant/MainActivity;->access$2700(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v3

    const-string v4, "in.zip"

    invoke-direct {v2, v3, v4}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    # setter for: Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;
    invoke-static {v0, v2}, Lru/rci02/assistant/MainActivity;->access$2602(Lru/rci02/assistant/MainActivity;Ljava/io/File;)Ljava/io/File;

    monitor-exit v1
    :try_end_1b
    .catchall {:try_start_3 .. :try_end_1b} :catchall_45

    .line 835
    :try_start_1b
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$14;->val$uri:Landroid/net/Uri;

    invoke-virtual {v0, v1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object v1

    .line 836
    if-nez v1, :cond_48

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0444\u0430\u0439\u043b \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_31
    .catch Ljava/lang/Exception; {:try_start_1b .. :try_end_31} :catch_31

    .line 846
    :catch_31
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkCloseIn()V
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$2500(Lru/rci02/assistant/MainActivity;)V

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$14;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$800(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v3, v0}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 847
    :goto_44
    return-void

    .line 834
    :catchall_45
    move-exception v0

    :try_start_46
    monitor-exit v1
    :try_end_47
    .catchall {:try_start_46 .. :try_end_47} :catchall_45

    :try_start_47
    throw v0

    .line 837
    :cond_48
    new-instance v2, Ljava/io/FileOutputStream;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2600(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    invoke-direct {v2, v0}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_53
    .catch Ljava/lang/Exception; {:try_start_47 .. :try_end_53} :catch_31

    .line 838
    :try_start_53
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->copyAll(Ljava/io/InputStream;Ljava/io/OutputStream;)J
    invoke-static {v0, v1, v2}, Lru/rci02/assistant/MainActivity;->access$600(Lru/rci02/assistant/MainActivity;Ljava/io/InputStream;Ljava/io/OutputStream;)J
    :try_end_58
    .catchall {:try_start_53 .. :try_end_58} :catchall_7f

    move-result-wide v4

    :try_start_59
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_5c
    .catch Ljava/io/IOException; {:try_start_59 .. :try_end_5c} :catch_c6
    .catch Ljava/lang/Exception; {:try_start_59 .. :try_end_5c} :catch_31

    :goto_5c
    :try_start_5c
    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V
    :try_end_5f
    .catch Ljava/lang/Exception; {:try_start_5c .. :try_end_5f} :catch_31

    .line 840
    :try_start_5f
    new-instance v0, Lru/rci02/assistant/BackupZip$Reader_;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkIn:Ljava/io/File;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$2600(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v1

    invoke-direct {v0, v1}, Lru/rci02/assistant/BackupZip$Reader_;-><init>(Ljava/io/File;)V
    :try_end_6a
    .catch Ljava/lang/Exception; {:try_start_5f .. :try_end_6a} :catch_87

    .line 841
    :try_start_6a
    const-string v1, "manifest.json"

    const/high16 v2, 0x100000

    invoke-virtual {v0, v1, v2}, Lru/rci02/assistant/BackupZip$Reader_;->text(Ljava/lang/String;I)Ljava/lang/String;

    move-result-object v1

    .line 842
    if-nez v1, :cond_90

    invoke-virtual {v0}, Lru/rci02/assistant/BackupZip$Reader_;->close()V

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0432 \u0430\u0440\u0445\u0438\u0432\u0435 \u043d\u0435\u0442 manifest.json \u2014 \u044d\u0442\u043e \u043d\u0435 \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_7f
    .catch Ljava/lang/Exception; {:try_start_6a .. :try_end_7f} :catch_31

    .line 838
    :catchall_7f
    move-exception v0

    :try_start_80
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_83
    .catch Ljava/io/IOException; {:try_start_80 .. :try_end_83} :catch_c8
    .catch Ljava/lang/Exception; {:try_start_80 .. :try_end_83} :catch_31

    :goto_83
    :try_start_83
    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    throw v0

    .line 840
    :catch_87
    move-exception v0

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u044d\u0442\u043e \u043d\u0435 \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f (\u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u043a\u0430\u043a \u0430\u0440\u0445\u0438\u0432)"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 843
    :cond_90
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    monitor-enter v2
    :try_end_93
    .catch Ljava/lang/Exception; {:try_start_83 .. :try_end_93} :catch_31

    :try_start_93
    iget-object v3, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v3, v0}, Lru/rci02/assistant/MainActivity;->access$2802(Lru/rci02/assistant/MainActivity;Lru/rci02/assistant/BackupZip$Reader_;)Lru/rci02/assistant/BackupZip$Reader_;

    monitor-exit v2
    :try_end_99
    .catchall {:try_start_93 .. :try_end_99} :catchall_c3

    .line 844
    :try_start_99
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v2, "manifest"

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "size"

    invoke-virtual {v0, v1, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v1, "name"

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$14;->val$uri:Landroid/net/Uri;

    # invokes: Lru/rci02/assistant/MainActivity;->displayName(Landroid/net/Uri;)Ljava/lang/String;
    invoke-static {v2, v3}, Lru/rci02/assistant/MainActivity;->access$400(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 845
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$14;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$14;->val$reqId:Ljava/lang/String;

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v0, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_c2
    .catch Ljava/lang/Exception; {:try_start_99 .. :try_end_c2} :catch_31

    goto :goto_44

    .line 843
    :catchall_c3
    move-exception v0

    :try_start_c4
    monitor-exit v2
    :try_end_c5
    .catchall {:try_start_c4 .. :try_end_c5} :catchall_c3

    :try_start_c5
    throw v0
    :try_end_c6
    .catch Ljava/lang/Exception; {:try_start_c5 .. :try_end_c6} :catch_31

    .line 838
    :catch_c6
    move-exception v0

    goto :goto_5c

    :catch_c8
    move-exception v1

    goto :goto_83
.end method
